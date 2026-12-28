import { describe, expect, it, vi } from "vitest";
import request from "supertest";
import jwt from "jsonwebtoken";

vi.mock("../src/libs/db", () => ({
  db: {
    user: {
      findUnique: vi.fn(async ({ where, select }) =>
        where.id === "user-1"
          ? { id: "user-1", name: "u", email: "u@x.dev", avatar: null, role: "USER", createdAt: new Date(), updatedAt: new Date(), ...(select?.password ? { password: "hash" } : {}) }
          : null
      ),
    },
  },
}));

import app from "../src/app";

const token = jwt.sign({ sub: "user-1" }, "test-secret-test-secret-123", { algorithm: "HS256" });
const PROBLEM = "6f1c1f8a-5b1e-4c1c-9a1e-1a2b3c4d5e6f";

describe("HTTP surface", () => {
  it("serves a health check", async () => {
    await request(app).get("/health").expect(200, { status: "ok" });
  });

  it("returns JSON 404 for unknown routes", async () => {
    const res = await request(app).get("/nope").expect(404);
    expect(res.body.success).toBe(false);
  });

  it("requires auth for the tutor and for problem details", async () => {
    await request(app).post(`/api/v1/tutor/${PROBLEM}/chat`).send({ action: "HINT" }).expect(401);
    await request(app).get(`/api/v1/problems/get-problem/${PROBLEM}`).expect(401);
  });

  it("rejects forged tokens", async () => {
    const forged = jwt.sign({ sub: "user-1" }, "wrong-secret-wrong-secret");
    await request(app).get("/api/v1/auth/check").set("Cookie", `accessToken=${forged}`).expect(401);
  });

  it("never returns the password hash from /auth/check", async () => {
    const res = await request(app).get("/api/v1/auth/check").set("Cookie", `accessToken=${token}`).expect(200);
    expect(res.body.user.id).toBe("user-1");
    expect(res.body.user).not.toHaveProperty("password");
  });

  it("blocks non-admins from admin routes with 403 (not 500)", async () => {
    await request(app).get("/api/v1/tutor/admin/usage").set("Cookie", `accessToken=${token}`).expect(403);
  });

  it("validates tutor requests before doing any work", async () => {
    const res = await request(app)
      .post(`/api/v1/tutor/${PROBLEM}/chat`)
      .set("Cookie", `accessToken=${token}`)
      .send({ action: "WRITE_MY_HOMEWORK" })
      .expect(400);
    expect(res.body.success).toBe(false);
  });

  it("sets security headers", async () => {
    const res = await request(app).get("/health");
    expect(res.headers["x-content-type-options"]).toBe("nosniff");
    expect(res.headers["x-powered-by"]).toBeUndefined();
  });
});
