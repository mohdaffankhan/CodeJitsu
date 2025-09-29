import { db } from "../libs/db";
import { authRequest } from "../middlewares/authMiddleware";
import { Response } from "express";
import { ApiError } from "../utils/apiError";
import { asyncHandler } from "../utils/asyncHandler";
import { StatusCodes } from "http-status-codes";
import {
  validateProblemData,
  validateUpdatedData,
} from "../validations/problem.validation";
import { handleZodError } from "../utils/handleZodError";
import { verifyRefSolutions } from "../libs/judge0.lib";
import { ApiResponse } from "../utils/apiResponse";
import { TestCase } from "../generated/prisma";

const createProblem = asyncHandler(
  async (req: authRequest, res: Response): Promise<any> => {
    const {
      title,
      description,
      difficulty,
      tags,
      examples,
      constraints,
      testCases,
      codeSnippets,
      referenceSolutions,
    } = handleZodError(validateProblemData(req.body));

    if (req.user?.role !== "ADMIN") {
      throw new ApiError(StatusCodes.FORBIDDEN, "Forbidden");
    }

    const existingProblem = await db.problem.findFirst({
      where: {
        title,
      },
    });

    if (existingProblem) {
      throw new ApiError(StatusCodes.CONFLICT, "Problem already exists");
    }

    try {
      if (testCases && referenceSolutions)
        await verifyRefSolutions(referenceSolutions, testCases);

      const newProblem = await db.problem.create({
        data: {
          title,
          description,
          difficulty,
          tags,
          examples,
          constraints,
          codeSnippets,
          referenceSolutions,
          userId: req.user.id,
          testCases: {
            create: testCases.map(({ input, output }: TestCase) => ({
              input,
              output,
            })),
          },
        },
        include: {
          testCases: true,
        },
      });

      return res
        .status(StatusCodes.CREATED)
        .json(
          new ApiResponse(
            StatusCodes.CREATED,
            "Problem created successfully",
            newProblem
          )
        );
    } catch (error) {
      throw new ApiError(
        StatusCodes.INTERNAL_SERVER_ERROR,
        "Error creating problem",
        error
      );
    }
  }
);

const getProblemById = asyncHandler(
  async (req: authRequest, res: Response): Promise<any> => {
    const { id } = req.params;
    if (!id) {
      throw new ApiError(StatusCodes.BAD_REQUEST, "Problem ID is required");
    }
    try {
      const problem = await db.problem.findUnique({
        where: { id },
      });

      if (!problem) {
        return res
          .status(StatusCodes.NOT_FOUND)
          .json(new ApiResponse(StatusCodes.NOT_FOUND, "Problem not found"));
      }

      return res
        .status(StatusCodes.OK)
        .json(
          new ApiResponse(
            StatusCodes.OK,
            "Problem fetched successfully",
            problem
          )
        );
    } catch (error) {
      throw new ApiError(
        StatusCodes.INTERNAL_SERVER_ERROR,
        "Error fetching problem",
        error
      );
    }
  }
);

const updateProblem = asyncHandler(
  async (req: authRequest, res: Response): Promise<any> => {
    if (req.user?.role !== "ADMIN") {
      throw new ApiError(StatusCodes.FORBIDDEN, "Forbidden");
    }

    const { id } = req.params;

    const existingProblem = await db.problem.findUnique({
      where: { id },
    });
    if (!existingProblem) {
      return res
        .status(StatusCodes.NOT_FOUND)
        .json(new ApiResponse(StatusCodes.NOT_FOUND, "Problem not found"));
    }

    const {
      title,
      description,
      difficulty,
      tags,
      examples,
      constraints,
      testCases,
      codeSnippets,
      referenceSolutions,
    } = handleZodError(validateUpdatedData(req.body));

    if (
      (testCases && !referenceSolutions) ||
      (!testCases && referenceSolutions)
    ) {
      throw new ApiError(
        StatusCodes.BAD_REQUEST,
        "Both testcases and referenceSolutions must be provided together"
      );
    }

    try {
      if (testCases && referenceSolutions)
        await verifyRefSolutions(referenceSolutions, testCases);

      const newProblem = await db.problem.update({
        where: { id },
        data: {
          title,
          description,
          difficulty,
          tags,
          examples,
          constraints,
          testCases,
          codeSnippets,
          referenceSolutions,
          userId: req.user.id,
        },
      });

      return res
        .status(StatusCodes.ACCEPTED)
        .json(
          new ApiResponse(
            StatusCodes.ACCEPTED,
            "Problem updated successfully",
            newProblem
          )
        );
    } catch (error) {
      throw new ApiError(
        StatusCodes.INTERNAL_SERVER_ERROR,
        "Error creating problem",
        error
      );
    }
  }
);

const getAllProblems = asyncHandler(
  async (req: authRequest, res: Response): Promise<any> => {
    try {
      // Get all the problem and also check that this is solved by current user or not
      const problems = await db.problem.findMany({
        include: {
          solvedBy: {
            where: {
              userId: req.user?.id,
            },
          },
        },
      });
      return res
        .status(StatusCodes.OK)
        .json(
          new ApiResponse(
            StatusCodes.OK,
            "Problems fetched successfully",
            problems
          )
        );
    } catch (error) {
      throw new ApiError(
        StatusCodes.INTERNAL_SERVER_ERROR,
        "Error fetching problems",
        error
      );
    }
  }
);

const getAllProblemsSolvedByUser = asyncHandler(
  async (req: authRequest, res: Response): Promise<any> => {
    try {
      const problems = await db.problem.findMany({
        where: {
          solvedBy: {
            some: {
              userId: req.user?.id,
            },
          },
        },
        include: {
          solvedBy: {
            where: {
              userId: req.user?.id,
            },
          },
        },
      });
      return res
        .status(StatusCodes.OK)
        .json(
          new ApiResponse(
            StatusCodes.OK,
            "Problems fetched successfully",
            problems
          )
        );
    } catch (error) {
      throw new ApiError(
        StatusCodes.INTERNAL_SERVER_ERROR,
        "Error fetching problems",
        error
      );
    }
  }
);

const deleteProblem = asyncHandler(
  async (req: authRequest, res: Response): Promise<any> => {
    if (req.user?.role !== "ADMIN") {
      throw new ApiError(StatusCodes.FORBIDDEN, "Forbidden");
    }
    try {
      const { id } = req.params;

      const existingProblem = await db.problem.findUnique({
        where: { id },
      });
      if (!existingProblem) {
        return res
          .status(StatusCodes.NOT_FOUND)
          .json(new ApiResponse(StatusCodes.NOT_FOUND, "Problem not found"));
      }

      await db.problem.delete({
        where: { id },
      });
      return res
        .status(StatusCodes.OK)
        .json(new ApiResponse(StatusCodes.OK, "Problem deleted successfully"));
    } catch (error) {
      throw new ApiError(
        StatusCodes.INTERNAL_SERVER_ERROR,
        "Error deleting problem",
        error
      );
    }
  }
);

export {
  createProblem,
  getProblemById,
  updateProblem,
  getAllProblems,
  getAllProblemsSolvedByUser,
  deleteProblem,
};
