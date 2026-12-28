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
import { assertAuthenticated } from "../utils/auth";
import { validateOrThrow } from "../utils/validation";

/** Ensures the playlist exists and belongs to the caller (prevents editing other users' playlists). */
async function assertOwnPlaylist(playlistId: string, userId: string) {
  const playlist = await db.playlist.findFirst({ where: { id: playlistId, userId }, select: { id: true } });
  if (!playlist) throw new ApiError(StatusCodes.NOT_FOUND, "Playlist not found");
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

/** Featured (public) playlists plus the caller's own, each with the caller's progress. */
const getAllPlaylists = asyncHandler(async (req: authRequest, res: Response) => {
  const userId = assertAuthenticated(req);
  const [playlists, solved] = await Promise.all([
    db.playlist.findMany({
      where: { OR: [{ userId }, { isPublic: true }] },
      orderBy: [{ isPublic: "desc" }, { createdAt: "asc" }],
      select: {
        id: true,
        title: true,
        description: true,
        isPublic: true,
        userId: true,
        createdAt: true,
        updatedAt: true,
        problems: { select: { problemId: true, problem: { select: { difficulty: true } } } },
      },
    }),
    db.problemSolved.findMany({ where: { userId }, select: { problemId: true } }),
  ]);
  const solvedSet = new Set(solved.map((s) => s.problemId));

  const data = playlists.map(({ problems, userId: owner, ...p }) => ({
    ...p,
    isOwner: owner === userId,
    problemCount: problems.length,
    solvedCount: problems.filter((x) => solvedSet.has(x.problemId)).length,
    difficulty: {
      EASY: problems.filter((x) => x.problem.difficulty === "EASY").length,
      MEDIUM: problems.filter((x) => x.problem.difficulty === "MEDIUM").length,
      HARD: problems.filter((x) => x.problem.difficulty === "HARD").length,
    },
    problemIds: problems.map((x) => x.problemId),
  }));
  res.status(StatusCodes.OK).json(new ApiResponse(StatusCodes.OK, "Playlists fetched successfully", data));
});

/** A playlist the caller owns or that is public, with problems in order and the caller's status. */
const getPlaylistById = asyncHandler(async (req: authRequest, res: Response) => {
  const { playlistId } = req.params;
  const userId = assertAuthenticated(req);

  const playlist = await db.playlist.findFirst({
    where: { id: playlistId, OR: [{ userId }, { isPublic: true }] },
    select: {
      id: true,
      title: true,
      description: true,
      isPublic: true,
      userId: true,
      createdAt: true,
      updatedAt: true,
      user: { select: { name: true } },
      problems: {
        orderBy: [{ position: "asc" }, { createdAt: "asc" }],
        select: { problem: { select: { id: true, slug: true, title: true, difficulty: true, tags: true, kind: true } } },
      },
    },
  });
  if (!playlist) throw new ApiError(StatusCodes.NOT_FOUND, "Playlist not found");

  const ids = playlist.problems.map((p) => p.problem.id);
  const [solved, attempted] = await Promise.all([
    db.problemSolved.findMany({ where: { userId, problemId: { in: ids } }, select: { problemId: true } }),
    db.submission.findMany({ where: { userId, problemId: { in: ids } }, distinct: ["problemId"], select: { problemId: true } }),
  ]);
  const solvedSet = new Set(solved.map((s) => s.problemId));
  const attemptedSet = new Set(attempted.map((s) => s.problemId));

  const { userId: owner, problems, user, ...rest } = playlist;
  res.status(StatusCodes.OK).json(
    new ApiResponse(StatusCodes.OK, "Playlist fetched successfully", {
      ...rest,
      isOwner: owner === userId,
      curator: playlist.isPublic ? "CodeJitsu" : user.name,
      problems: problems.map(({ problem }) => ({
        ...problem,
        status: solvedSet.has(problem.id) ? "SOLVED" : attemptedSet.has(problem.id) ? "ATTEMPTED" : null,
      })),
    })
  );
});

const addProblemToPlaylist = asyncHandler(
  async (req: authRequest, res: Response) => {
    const { playlistId, problemIds } = validateOrThrow(
      validatePlaylistProblem({
        playlistId: req.params.playlistId,
        problemIds: req.body.problemIds,
      })
    );

    const userId = assertAuthenticated(req);
    await assertOwnPlaylist(playlistId, userId);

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
    await assertOwnPlaylist(playlistId, userId);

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
