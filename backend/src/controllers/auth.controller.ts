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
import { validateRegisterData } from "../validations/user.validation";
import { handleZodError } from "../utils/handleZodError";

const registerUser = asyncHandler(async (req:Request, res: Response): Promise<any> => {
     const { email, name, password } = handleZodError(validateRegisterData(req.body));
    
      try {
        const existingUser = await db.user.findUnique({
          where: {
            email,
          },
        })

        if (existingUser) {
          throw new ApiError( StatusCodes.CONFLICT, "Email already registered");
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = await db.user.create({
          data: {
            email,
            name,
            password: hashedPassword,
            role: UserRole.USER
          },
        });

        const accessToken = jwt.sign({ sub: newUser.id }, config.jwt_secret as string, {
          expiresIn: "7d",
        });

        const options = {
          httpOnly: true, //cookie cannot be accessed by client side js
          samesite:"strict",
          secure: process.env.NODE_ENV !== "development",
          maxAge: 1000 * 60 * 60 * 24 * 7 // 7 days
        };
        
        res
        .status(StatusCodes.CREATED)
        .cookie("accessToken", accessToken, options)
        .json(new ApiResponse(StatusCodes.CREATED, "User created", { accessToken }));
      } catch (error) {
        console.error(error);
        // return next(createHttpError(StatusCodes.BAD_REQUEST, "Something went wrong"));
        throw new ApiError(StatusCodes.BAD_REQUEST, "User registration failed", error);
      }
    });


export { registerUser }