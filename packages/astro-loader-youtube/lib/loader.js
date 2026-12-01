import {basename, dirname, join, relative, resolve} from "node:path"
import {fileURLToPath} from "node:url"

import {syncYoutube} from "youtube-videos-sync"

import {createYoutubeSchema} from "./schema.js"

const toPosix = (path) => path.split("\\").join("/")

const createLogger = (logger) => ({
  info: (message) => logger.info(message),
  warn: (message) => logger.warn(message),
  error: (message) => logger.error(message),
})

const STATISTICS = ["viewCount", "likeCount", "commentCount", "favoriteCount"]

/** A video listed by several playlists is stored once. */
const collectVideos = (playlists) => {
  const videos = new Map()

  for (const playlist of playlists) {
    for (const {cover, ...video} of playlist.videos) {
      const entry = videos.get(video.id) ?? {video, cover, playlistIds: []}

      entry.playlistIds.push(playlist.id)
      videos.set(video.id, entry)
    }
  }

  return videos
}

const toData = ({video: {id, snippet, statistics}, playlistIds}) => ({
  ...snippet,
  id,
  statistics: Object.fromEntries(
    STATISTICS.map((key) => [key, Number(statistics?.[key] ?? 0)])
  ),
  playlistIds,
})

/**
 * Sync the playlists of a channel or an account and store one entry per video,
 * its id being the id of the video.
 *
 * @param {Omit<import("youtube-videos-sync").Options, "storeDir" | "logger"> & {storeDir?: string}} [options] The options of `youtube-videos-sync`
 * @returns {import("astro/loaders").Loader}
 */
export function youtubeLoader(options = {}) {
  return {
    name: "youtube-loader",
    schema: createYoutubeSchema(),
    load: async ({store, parseData, generateDigest, logger, config}) => {
      const rootDir = fileURLToPath(config.root)
      const {playlists} = await syncYoutube({
        ...options,
        storeDir: resolve(rootDir, options.storeDir ?? ".youtube"),
        logger: createLogger(logger),
      })
      const entries = collectVideos(playlists)

      for (const [id, entry] of entries) {
        const data = toData(entry)
        const digest = generateDigest(data)

        if (store.get(id)?.digest === digest) continue

        // Astro resolves the cover from the file of the entry: the covers
        // folder of the store stands for it
        const filePath = entry.cover
          ? toPosix(relative(rootDir, join(dirname(entry.cover), `${id}.json`)))
          : undefined

        store.set({
          id,
          data: await parseData({
            id,
            filePath,
            data: entry.cover
              ? {...data, cover: `./${basename(entry.cover)}`}
              : data,
          }),
          digest,
          filePath,
        })
      }

      for (const id of store.keys()) {
        if (!entries.has(id)) store.delete(id)
      }
    },
  }
}
