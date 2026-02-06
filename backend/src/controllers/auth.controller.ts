import { Request, Response } from "express";
import { db } from "../libs/db";
import { ApiError } from "../utils/apiError";
import { ApiResponse } from "../utils/apiResponse";
import { asyncHandler } from "../utils/asyncHandler";
import { StatusCodes } from "http-status-codes";
import { UserRole } from "../generated/prisma";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { config } from "../config/config";
import {
  validateLoginData,
  validateRegisterData,
} from "../validations/user.validation";
import { handleZodError } from "../utils/handleZodError";
import { authRequest } from "../middlewares/authMiddleware";

const registerUser = asyncHandler(
  async (req: Request, res: Response): Promise<any> => {
    const { email, name, password } = handleZodError(
      validateRegisterData(req.body)
    );

    try {
      const existingUser = await db.user.findUnique({
        where: {
          email,
        },
      });

      if (existingUser) {
        throw new ApiError(StatusCodes.CONFLICT, "Email already registered");
      }

      const hashedPassword = await bcrypt.hash(password, 10);

      const newUser = await db.user.create({
        data: {
          email,
          name,
          password: hashedPassword,
          role: UserRole.USER,
        },
      });

      const accessToken = jwt.sign(
        { sub: newUser.id },
        config.jwt_secret as string,
        {
          expiresIn: "7d",
        }
      );

      const options = {
        httpOnly: true, //cookie cannot be accessed by client side js
        samesite: "strict",
        secure: process.env.NODE_ENV !== "development",
        maxAge: 1000 * 60 * 60 * 24 * 7, // 7 days
      };

      res
        .status(StatusCodes.CREATED)
        .cookie("accessToken", accessToken, options)
        .json(
          new ApiResponse(StatusCodes.CREATED, "User created", { accessToken, user: newUser })
        );
    } catch (error) {
      throw new ApiError(
        StatusCodes.BAD_REQUEST,
        "User registration failed",
        error
      );
    }
  }
);

const loginUser = asyncHandler(
  async (req: Request, res: Response): Promise<any> => {
    const { email, password } = handleZodError(validateLoginData(req.body));

    try {
      const user = await db.user.findUnique({
        where: {
          email,
        },
      });

      if (!user) {
        throw new ApiError(StatusCodes.NOT_FOUND, "User not found");
      }

      const isPasswordValid = await bcrypt.compare(password, user.password);

      if (!isPasswordValid) {
        throw new ApiError(StatusCodes.UNAUTHORIZED, "Invalid credentials");
      }

      const accessToken = jwt.sign(
        { sub: user.id },
        config.jwt_secret as string,
        {
          expiresIn: "7d",
        }
      );

      const options = {
        httpOnly: true, //cookie cannot be accessed by client side js
        samesite: "strict",
        secure: process.env.NODE_ENV !== "development",
        maxAge: 1000 * 60 * 60 * 24 * 7, // 7 days
      };

      res
        .status(StatusCodes.OK)
        .cookie("accessToken", accessToken, options)
        .json(
          new ApiResponse(StatusCodes.OK, "User logged in", { accessToken, user })
        );
    } catch (error) {
      console.error(error);
      throw new ApiError(StatusCodes.BAD_REQUEST, "User login failed", error);
    }
  }
);

const logoutUser = asyncHandler(async (req, res) => {
  res
    .status(StatusCodes.OK)
    .clearCookie("accessToken")
    .json(new ApiResponse(StatusCodes.OK, "Logged out successfully"));
});

export const checkAuth = async (req: authRequest, res: Response) => {
  try {
    res.status(200).json({
      success: true,
      message: "User authenticated successfully",
      user: req.user,
    });
  } catch (error) {
    console.error("Auth Check Error:", error);
    res.status(500).json({ error: "Failed to check authentication" });
  }
};

export { registerUser, loginUser, logoutUser };

