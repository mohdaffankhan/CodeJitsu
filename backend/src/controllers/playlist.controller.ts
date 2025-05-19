import { Response } from "express";
import { db } from "../libs/db";
import { authRequest } from "../middlewares/authMiddleware";
import { asyncHandler } from "../utils/asyncHandler";
import { ApiError } from "../utils/apiError";
import { StatusCodes } from "http-status-codes";
import { ApiResponse } from "../utils/apiResponse";
import { handleZodError } from "../utils/handleZodError";
import {
  validateCreatePlaylist,
  validatePlaylistProblem,
} from "../validations/playlist.validation";
import { z } from "zod";

const assertAuthenticated = (req: authRequest) => {
  const userId = req.user?.id;
  if (!userId)
    throw new ApiError(StatusCodes.UNAUTHORIZED, "User not authenticated");
  return userId;
};

function validateOrThrow<T>(result: z.SafeParseReturnType<any, T>): T {
  if (!result.success) return handleZodError(result);
  return result.data;
}

const createPlaylist = asyncHandler(async (req: authRequest, res: Response) => {
  const { title, description } = handleZodError(
    validateCreatePlaylist(req.body)
  );
  const userId = assertAuthenticated(req);

  try {
    const playlist = await db.playlist.create({
      data: {
        title,
        description,
        userId,
      },
    });

    res
      .status(StatusCodes.CREATED)
      .json(
        new ApiResponse(
          StatusCodes.CREATED,
          `${title} playlist created successfully`,
          playlist
        )
      );
  } catch (error) {
    throw new ApiError(
      StatusCodes.BAD_REQUEST,
      "Playlist Creation Failed",
      error
    );
  }
});

const getAllPlaylists = asyncHandler(
  async (req: authRequest, res: Response) => {
    const userId = assertAuthenticated(req);

    try {
      const playlists = await db.playlist.findMany({
        where: {
          userId,
        },
        include: {
          problems: {
            include: {
              problem: true,
            },
          },
        },
      });

      if (playlists.length === 0) {
        res
          .status(StatusCodes.NOT_FOUND)
          .json(new ApiResponse(StatusCodes.NOT_FOUND, "No playlists found"));
        return;
      }

      res
        .status(StatusCodes.OK)
        .json(
          new ApiResponse(
            StatusCodes.OK,
            "Playlists fetched successfully",
            playlists
          )
        );
    } catch (error) {
      throw new ApiError(
        StatusCodes.INTERNAL_SERVER_ERROR,
        "Error fetching playlists",
        error
      );
    }
  }
);

const getPlaylistById = asyncHandler(
  async (req: authRequest, res: Response) => {
    const { playlistId } = req.params;
    if (!playlistId)
      throw new ApiError(StatusCodes.BAD_REQUEST, "Playlist ID is required");

    const userId = assertAuthenticated(req);

    try {
      const playlist = await db.playlist.findUnique({
        where: { id: playlistId, userId },
        include: {
          problems: {
            include: {
              problem: true,
            },
          },
        },
      });
      if (!playlist) {
        res
          .status(StatusCodes.NOT_FOUND)
          .json(new ApiResponse(StatusCodes.NOT_FOUND, "Playlist not found"));
        return;
      }
      res
        .status(StatusCodes.OK)
        .json(
          new ApiResponse(
            StatusCodes.OK,
            "Playlist fetched successfully",
            playlist
          )
        );
    } catch (error) {
      throw new ApiError(
        StatusCodes.INTERNAL_SERVER_ERROR,
        "Error fetching playlist",
        error
      );
    }
  }
);

const addProblemToPlaylist = asyncHandler(
  async (req: authRequest, res: Response) => {
    const { playlistId, problemIds } = validateOrThrow(
      validatePlaylistProblem({
        playlistId: req.params.playlistId,
        problemIds: req.body.problemIds,
      })
    );

    const userId = assertAuthenticated(req);

    try {
      const result = await db.$transaction(async (tx) => {
        const inserted = await tx.problemInPlaylist.createMany({
          data: problemIds.map((problemId) => ({
            playlistId,
            problemId,
          })),
          skipDuplicates: true,
        });

        await tx.playlist.update({
          where: { id: playlistId },
          data: { updatedAt: new Date() },
        });

        return inserted;
      });

      res
        .status(StatusCodes.OK)
        .json(
          new ApiResponse(
            StatusCodes.OK,
            "Problem(s) added to playlist successfully",
            result
          )
        );
    } catch (error) {
      throw new ApiError(
        StatusCodes.INTERNAL_SERVER_ERROR,
        "Error adding problem(s) to playlist",
        error
      );
    }
  }
);

const deletePlaylist = asyncHandler(async (req: authRequest, res: Response) => {
  const { playlistId } = req.params;
  const userId = assertAuthenticated(req);

  try {
    const playlist = await db.playlist.findFirst({
      where: { id: playlistId, userId },
    });
    if (!playlist) {
      res
        .status(StatusCodes.NOT_FOUND)
        .json(new ApiResponse(StatusCodes.NOT_FOUND, "Playlist not found"));
      return;
    }

    await db.playlist.delete({
      where: { id: playlistId },
    });

    res.status(StatusCodes.NO_CONTENT).send();
  } catch (error) {
    throw new ApiError(
      StatusCodes.INTERNAL_SERVER_ERROR,
      "Error deleting playlist",
      error
    );
  }
});

const removeProblemFromPlaylist = asyncHandler(
  async (req: authRequest, res: Response) => {
    const { playlistId, problemIds } = validateOrThrow(
      validatePlaylistProblem({
        playlistId: req.params.playlistId,
        problemIds: req.body.problemIds,
      })
    );
    const userId = assertAuthenticated(req);

    // Only delete given problemIds not all

    try {
      await db.$transaction(async (tx) => {
        await tx.problemInPlaylist.deleteMany({
          where: {
            playlistId,
            problemId: {
              in: problemIds,
            },
          },
        });

        await tx.playlist.update({
          where: { id: playlistId },
          data: { updatedAt: new Date() },
        });
      });

      res.status(StatusCodes.NO_CONTENT).send();
    } catch (error) {
      throw new ApiError(
        StatusCodes.INTERNAL_SERVER_ERROR,
        "Error removing problem from playlist",
        error
      );
    }
  }
);

export {
  createPlaylist,
  getAllPlaylists,
  getPlaylistById,
  addProblemToPlaylist,
  deletePlaylist,
  removeProblemFromPlaylist,
};
