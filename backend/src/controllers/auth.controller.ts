import { Request, Response, CookieOptions } from "express";
import { StatusCodes } from "http-status-codes";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { db } from "../libs/db";
import { ApiError } from "../utils/apiError";
import { ApiResponse } from "../utils/apiResponse";
import { asyncHandler } from "../utils/asyncHandler";
import { UserRole } from "../generated/prisma";
import { config } from "../config/config";
import { validateLoginData, validateRegisterData } from "../validations/user.validation";
import { handleZodError } from "../utils/handleZodError";
import { authRequest } from "../middlewares/authMiddleware";
import { publicUserSelect } from "../utils/publicUser";

const SEVEN_DAYS_MS = 1000 * 60 * 60 * 24 * 7;

const cookieOptions: CookieOptions = {
  httpOnly: true, // not readable from client-side JS
  sameSite: config.isProd ? "none" : "lax", // cross-site in prod (separate API domain) requires secure+none
  secure: config.isProd,
  maxAge: SEVEN_DAYS_MS,
  path: "/",
};

// Pre-computed hash so failed lookups take as long as real comparisons (no user enumeration by timing).
const DUMMY_HASH = bcrypt.hashSync("codejitsu-timing-equaliser", 10);

const signToken = (userId: string) =>
  jwt.sign({ sub: userId }, config.jwt_secret, { expiresIn: "7d", algorithm: "HS256" });

const registerUser = asyncHandler(async (req: Request, res: Response) => {
  const { email, name, password } = handleZodError(validateRegisterData(req.body));

  const existingUser = await db.user.findUnique({ where: { email }, select: { id: true } });
  if (existingUser) throw new ApiError(StatusCodes.CONFLICT, "Email already registered");

  const user = await db.user.create({
    data: { email, name, password: await bcrypt.hash(password, 10), role: UserRole.USER },
    select: publicUserSelect,
  });

  res
    .status(StatusCodes.CREATED)
    .cookie("accessToken", signToken(user.id), cookieOptions)
    .json(new ApiResponse(StatusCodes.CREATED, "User created", { user }));
});

const loginUser = asyncHandler(async (req: Request, res: Response) => {
  const { email, password } = handleZodError(validateLoginData(req.body));

  const record = await db.user.findUnique({ where: { email } });
  const valid = await bcrypt.compare(password, record?.password ?? DUMMY_HASH);
  if (!record || !valid) throw new ApiError(StatusCodes.UNAUTHORIZED, "Invalid email or password");

  const { password: _omit, ...user } = record;

  res
    .status(StatusCodes.OK)
    .cookie("accessToken", signToken(user.id), cookieOptions)
    .json(new ApiResponse(StatusCodes.OK, "User logged in", { user }));
});

const logoutUser = asyncHandler(async (_req: Request, res: Response) => {
  const { maxAge: _maxAge, ...clearOptions } = cookieOptions;
  res
    .status(StatusCodes.OK)
    .clearCookie("accessToken", clearOptions)
    .json(new ApiResponse(StatusCodes.OK, "Logged out successfully"));
});

const checkAuth = (req: authRequest, res: Response) => {
  res.status(StatusCodes.OK).json({
    success: true,
    message: "User authenticated successfully",
    user: req.user,
  });
};

export { registerUser, loginUser, logoutUser, checkAuth };
