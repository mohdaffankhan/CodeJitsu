import jwt from "jsonwebtoken";
import { Request, Response, NextFunction } from "express";
import { StatusCodes } from "http-status-codes";
import { config } from "../config/config";
import { db } from "../libs/db";
import { ApiError } from "../utils/apiError";
import { PublicUser, publicUserSelect } from "../utils/publicUser";

export interface authRequest extends Request {
  user?: PublicUser;
}

export const authenticate = async (req: Request, _res: Response, next: NextFunction) => {
  const header = req.headers.authorization;
  const token = header?.startsWith("Bearer ") ? header.slice(7) : req.cookies?.accessToken;
  if (!token) throw new ApiError(StatusCodes.UNAUTHORIZED, "Unauthorized");

  let userId: string;
  try {
    const decoded = jwt.verify(token, config.jwt_secret, { algorithms: ["HS256"] });
    if (typeof decoded === "string" || !decoded.sub) throw new Error("Malformed token");
    userId = decoded.sub;
  } catch {
    throw new ApiError(StatusCodes.UNAUTHORIZED, "Unauthorized");
  }

  // Never load the password hash into the request context.
  const user = await db.user.findUnique({ where: { id: userId }, select: publicUserSelect });
  if (!user) throw new ApiError(StatusCodes.UNAUTHORIZED, "Unauthorized");

  (req as authRequest).user = user;
  next();
};

export const checkAdmin = (req: authRequest, _res: Response, next: NextFunction) => {
  if (req.user?.role !== "ADMIN") {
    throw new ApiError(StatusCodes.FORBIDDEN, "Access denied. Admins only.");
  }
  next();
};
