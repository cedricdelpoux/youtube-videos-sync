/**
 * @typedef {import("./lib/options.js").SyncOptions} Options
 * @typedef {import("./lib/options.js").Logger} Logger
 * @typedef {import("./lib/read.js").SyncedPlaylist} SyncedPlaylist
 * @typedef {import("./lib/read.js").SyncedVideo} SyncedVideo
 */

export {generateToken, getAuth} from "./lib/auth.js"
export {getCoverUrl} from "./lib/covers.js"
export {readYoutube} from "./lib/read.js"
export {syncYoutube} from "./lib/sync.js"
