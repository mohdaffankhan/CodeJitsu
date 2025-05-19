import { Response } from "express";
import { db } from "../libs/db";
import { authRequest } from "../middlewares/authMiddleware";
import { asyncHandler } from "../utils/asyncHandler";
import { ApiError } from "../utils/apiError";
import { StatusCodes } from "http-status-codes";
import { ApiResponse } from "../utils/apiResponse";

const createPlaylist = asyncHandler(async (req: authRequest, res: Response) => {
  const { title, description } = req.body;
  const userId = req.user?.id;
  if (!userId) throw new Error("User must be logged in");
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
    const userId = req.user?.id;
    if (!userId)
      throw new ApiError(StatusCodes.UNAUTHORIZED, "User must be logged in");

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

    const userId = req.user?.id;
    if (!userId)
      throw new ApiError(StatusCodes.UNAUTHORIZED, "User must be logged in");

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


export { createPlaylist, getAllPlaylists , getPlaylistById};
