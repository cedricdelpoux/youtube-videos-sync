import {resolve} from "node:path"

import {DEFAULT_OPTIONS} from "./options.js"
import {createStore} from "./store.js"

/**
 * @typedef {import("./youtube.js").Video & {cover: string | null}} SyncedVideo The video as YouTube returns it, with the path of its cover
 * @typedef {Omit<import("./youtube.js").Playlist, "videos"> & {videos: SyncedVideo[]}} SyncedPlaylist
 */

/**
 * Put the playlists, their videos and the covers together.
 *
 * @param {object} params
 * @param {Array<import("./youtube.js").Playlist & {videoIds: string[]}>} params.stored
 * @param {Map<string, import("./youtube.js").Video>} params.videosById
 * @param {Map<string, string>} params.covers
 * @returns {SyncedPlaylist[]}
 */
export const assemble = ({stored, videosById, covers}) =>
  stored.map(({videoIds, ...playlist}) => ({
    ...playlist,
    videos: videoIds
      .filter((id) => videosById.has(id))
      .map((id) => ({...videosById.get(id), cover: covers.get(id) ?? null})),
  }))

/**
 * Read what a sync stored, without any request.
 *
 * @param {{storeDir?: string}} [options]
 * @returns {Promise<SyncedPlaylist[]>}
 */
export const readYoutube = async ({
  storeDir = DEFAULT_OPTIONS.storeDir,
} = {}) => {
  const store = createStore({dir: resolve(/*turbopackIgnore: true*/ storeDir)})
  const [playlistIds, playlists, videos, covers] = await Promise.all([
    store.readPlaylistIds(),
    store.readPlaylists(),
    store.readVideos(),
    store.readCovers(),
  ])
  const byId = new Map(playlists.map((playlist) => [playlist.id, playlist]))

  return assemble({
    stored: playlistIds.map((id) => byId.get(id)).filter(Boolean),
    videosById: new Map(videos.map((video) => [video.id, video])),
    covers,
  })
}
