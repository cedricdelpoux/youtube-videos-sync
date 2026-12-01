import {z} from "astro/zod"

const statistics = z.object({
  viewCount: z.coerce.number(),
  likeCount: z.coerce.number(),
  commentCount: z.coerce.number(),
  favoriteCount: z.coerce.number(),
})

const thumbnail = z.object({
  url: z.string(),
  width: z.number().optional(),
  height: z.number().optional(),
})

/**
 * The data of a video: its snippet, its statistics, the playlists that hold it
 * and its cover. The other fields YouTube returns are kept as they are.
 *
 * Pass the `image` helper of the content config schema function to make the
 * cover an optimised image: `schema: ({image}) => createYoutubeSchema({image})`.
 *
 * @param {{image?: () => import("astro/zod").ZodType}} [options]
 */
export const createYoutubeSchema = ({image} = {}) =>
  z
    .object({
      id: z.string(),
      title: z.string(),
      description: z.string(),
      publishedAt: z.coerce.date(),
      channelId: z.string(),
      channelTitle: z.string(),
      tags: z.array(z.string()).optional(),
      categoryId: z.string().optional(),
      thumbnails: z.record(z.string(), thumbnail).optional(),
      statistics,
      playlistIds: z.array(z.string()),
      cover: (image ? image() : z.string()).optional(),
    })
    .passthrough()
