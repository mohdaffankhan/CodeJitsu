import jwt from "jsonwebtoken";
import { Request, Response, NextFunction } from "express";
import { config } from "../config/config";
import { db } from "../libs/db";
import { ApiError } from "../utils/apiError";
import { StatusCodes } from "http-status-codes";

export interface authRequest extends Request {
    user?: string;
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
        authReq.user = user.id;
        next();
    } catch (error) {
        throw new ApiError(StatusCodes.UNAUTHORIZED, "Unauthorized", error);
    }
}