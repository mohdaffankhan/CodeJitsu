import { z } from "zod";

const createPlaylistSchema = z.object({
  title: z.string().min(1, { message: "Title is required" }),
  description: z
    .string()
    .min(1, { message: "Description is required" })
    .optional(),
});

const addProblemSchema = z.object({
  playlistId: z.string().uuid(),
  problemIds: z.array(z.string().uuid()).min(1),
});

type CreatePlaylistSchema = z.infer<typeof createPlaylistSchema>;
const validateCreatePlaylist = (data: CreatePlaylistSchema) => {
  return createPlaylistSchema.safeParse(data);
};

type AddProblemSchema = z.infer<typeof addProblemSchema>;
const validatePlaylistProblem = (data: AddProblemSchema) => {
  return addProblemSchema.safeParse(data);
};

export { validateCreatePlaylist, validatePlaylistProblem };
