import { StatusCodes } from "http-status-codes";
import { authRequest } from "../middlewares/authMiddleware";
import { ApiError } from "./apiError";

export const assertAuthenticated = (req: authRequest) => {
  const userId = req.user?.id;
  if (!userId)
    throw new ApiError(StatusCodes.UNAUTHORIZED, "User not authenticated");
  return userId;
};