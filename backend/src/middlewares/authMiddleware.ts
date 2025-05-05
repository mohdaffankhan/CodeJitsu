import jwt from "jsonwebtoken";
import { Request, Response, NextFunction } from "express";
import { config } from "../config/config";
import { db } from "../libs/db";
import { ApiError } from "../utils/apiError";
import { StatusCodes } from "http-status-codes";
import { UserRole } from "../generated/prisma";

export interface authRequest extends Request {
    user?: {
        name: string | null; 
        id: string;
        email: string;
        avatar: string | null;
        role: UserRole;
        password: string;
        createdAt: Date;
        updatedAt: Date;
    };
}

export const authenticate = async (req:Request, res:Response, next:NextFunction) => {
    const token = req.headers.authorization?.replace("Bearer ", "") ?? req.cookies.accessToken;

    if(!token) {
        throw new ApiError(StatusCodes.UNAUTHORIZED, "Unauthorized");
    }

    try {
        const decoded = jwt.verify(token, config.jwt_secret as string);
        const user = await db.user.findUnique({
            where: {
                id: decoded?.sub as string,
            },
        })
        if (!user) {
            throw new ApiError(StatusCodes.UNAUTHORIZED, "Unauthorized");
        }
        const authReq = req as authRequest;
        authReq.user = user;
        next();
    } catch (error) {
        throw new ApiError(StatusCodes.UNAUTHORIZED, "Unauthorized", error);
    }
}

export const checkAdmin = (req: authRequest, res: Response, next: NextFunction) => {
    try {
        if (req.user?.role !== "ADMIN") {
            throw new ApiError(StatusCodes.FORBIDDEN, "Access denied. User is not an admin.");
        }
        next();
    } catch (error) {
        throw new ApiError(StatusCodes.INTERNAL_SERVER_ERROR, "Failed to authenticate", error);
    }
}