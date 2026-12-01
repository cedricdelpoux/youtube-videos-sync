/**
 * @typedef {object} Logger
 * @property {(message: string) => void} info
 * @property {(message: string) => void} warn
 * @property {(message: string) => void} error
 */

/**
 * @typedef {object} SyncOptions
 * @property {string | string[]} [playlistId] The id(s) of the playlists to sync, found in their URL: https://www.youtube.com/playlist?list=PLAYLIST_ID
 * @property {string | string[]} [channelId] The id(s) of the channels whose playlists are synced. Ignored when `playlistId` is set.
 * @property {string} [storeDir] Directory the playlists, the videos and their covers are kept in, ".youtube" by default. Delete it to fetch everything again.
 * @property {boolean} [skipCovers] Leave the covers out, `false` by default
 * @property {boolean} [debug] Log the progress of every step
 * @property {import("google-auth-library").OAuth2Client} [auth] Google client, built from the environment variables by default
 * @property {Logger} [logger] Receives the messages of the sync, `console` by default
 */

export const DEFAULT_OPTIONS = {
  storeDir: ".youtube",
  skipCovers: false,
  debug: false,
}

// The API accepts 50 items per page at most
export const PAGE_SIZE = 50

export const VIDEO_PARTS = [
  "snippet",
  "statistics",
  "localizations",
  "recordingDetails",
]
