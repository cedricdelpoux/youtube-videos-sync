import {posix, relative} from "node:path"

const ENV_NAME = "NEXT_YOUTUBE_OPTIONS"

/**
 * @typedef {object} PathOptions
 * @property {string} [storeDir] Directory the playlists, the videos and their covers are synced to, ".youtube" by default
 * @property {string} [publicDir] Directory inside `public/` the covers are copied to, "public/youtube" by default. It is managed by the adapter: it is emptied before every sync.
 */

/**
 * @typedef {Omit<import("youtube-videos-sync").Options, "storeDir"> & PathOptions} Options
 */

export const DEFAULT_PATHS = {
  storeDir: ".youtube",
  publicDir: "public/youtube",
}

/**
 * The next.config process hands the paths to the server code that reads the
 * videos, which is bundled apart and does not see the config.
 *
 * @param {PathOptions} paths
 */
export const setPaths = ({storeDir, publicDir}) => {
  process.env[ENV_NAME] = JSON.stringify({storeDir, publicDir})
}

/** @param {PathOptions} [overrides] */
export const resolvePaths = (overrides = {}) => ({
  ...DEFAULT_PATHS,
  ...JSON.parse(process.env[ENV_NAME] || "{}"),
  ...overrides,
})

export const getPublicPath = (publicDir) => {
  const path = posix.normalize(
    relative("public", publicDir).split("\\").join("/")
  )

  if (path.startsWith("..")) {
    throw new Error(`"publicDir" must be inside "public", got "${publicDir}"`)
  }

  return path === "." ? "" : `/${path}`
}
