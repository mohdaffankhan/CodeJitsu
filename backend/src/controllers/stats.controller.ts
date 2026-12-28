import { Response } from "express";
import { StatusCodes } from "http-status-codes";
import { authRequest } from "../middlewares/authMiddleware";
import { asyncHandler } from "../utils/asyncHandler";
import { ApiResponse } from "../utils/apiResponse";
import { assertAuthenticated } from "../utils/auth";
import { getUserStats } from "../services/stats.service";

const getMyStats = asyncHandler(async (req: authRequest, res: Response) => {
  const userId = assertAuthenticated(req);
  res.status(StatusCodes.OK).json(new ApiResponse(StatusCodes.OK, "Stats fetched", await getUserStats(userId)));
});

export { getMyStats };
