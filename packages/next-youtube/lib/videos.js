import {basename, posix} from "node:path"

import {readYoutube} from "youtube-videos-sync/store"

import {getPublicPath, resolvePaths} from "./options.js"

/**
 * @typedef {import("./options.js").PathOptions} PathOptions
 * @typedef {Omit<import("youtube-videos-sync").SyncedVideo, "cover" | "snippet" | "statistics"> & import("youtube-videos-sync").SyncedVideo["snippet"] & {statistics: {viewCount: number, likeCount: number, commentCount: number, favoriteCount: number}, cover: string | null, playlistIds: string[]}} Video The video as YouTube returns it, its snippet spread, with the URL of its cover and the playlists that hold it
 * @typedef {Omit<import("youtube-videos-sync").SyncedPlaylist, "videos"> & {videos: Video[]}} Playlist
 */

const toStatistics = (statistics = {}) => ({
  viewCount: Number(statistics.viewCount ?? 0),
  likeCount: Number(statistics.likeCount ?? 0),
  commentCount: Number(statistics.commentCount ?? 0),
  favoriteCount: Number(statistics.favoriteCount ?? 0),
})

/**
 * The synced playlists, with the snippet of each video spread, its statistics
 * as numbers and its cover turned into a URL.
 *
 * @param {PathOptions} [paths]
 * @returns {Promise<Playlist[]>}
 */
export const getPlaylists = async (paths) => {
  const {storeDir, publicDir} = resolvePaths(paths)
  const publicPath = getPublicPath(publicDir)
  const playlists = await readYoutube({storeDir})

  return playlists.map(({videos, ...playlist}) => ({
    ...playlist,
    videos: videos.map(({cover, snippet, statistics, ...video}) => ({
      ...video,
      ...snippet,
      statistics: toStatistics(statistics),
      cover: cover ? posix.join(publicPath, basename(cover)) : null,
      playlistIds: playlists
        .filter(({videos}) => videos.some(({id}) => id === video.id))
        .map(({id}) => id),
    })),
  }))
}

/**
 * The synced videos, each one once, in the order of the playlists.
 *
 * @param {PathOptions} [paths]
 * @returns {Promise<Video[]>}
 */
export const getVideos = async (paths) => {
  const videos = (await getPlaylists(paths)).flatMap(({videos}) => videos)

  return [...new Map(videos.map((video) => [video.id, video])).values()]
}

/**
 * @param {string} id The id of the video
 * @param {PathOptions} [paths]
 * @returns {Promise<Video | null>}
 */
export const getVideo = async (id, paths) =>
  (await getVideos(paths)).find((video) => video.id === id) ?? null
