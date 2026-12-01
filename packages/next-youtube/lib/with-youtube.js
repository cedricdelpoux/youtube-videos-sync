import {cp, mkdir, rm} from "node:fs/promises"
import {basename, join} from "node:path"

import {syncYoutube} from "youtube-videos-sync"

import {DEFAULT_PATHS, getPublicPath, setPaths} from "./options.js"

const SYNC_PHASES = ["phase-development-server", "phase-production-build"]
const SYNCED_ENV_NAME = "NEXT_YOUTUBE_SYNCED"

const logger = {
  info: (message) => console.log(`youtube: ${message}`),
  warn: (message) => console.warn(`youtube: ${message}`),
  error: (message) => console.error(`youtube: ${message}`),
}

const copyCovers = async ({playlists, publicDir}) => {
  await rm(publicDir, {recursive: true, force: true})

  const covers = new Set(
    playlists.flatMap(({videos}) => videos.map(({cover}) => cover))
  )

  covers.delete(null)

  if (covers.size > 0) {
    await mkdir(publicDir, {recursive: true})
  }

  for (const cover of covers) {
    await cp(cover, join(publicDir, basename(cover)))
  }

  return covers.size
}

const sync = async (options) => {
  const {publicDir, ...syncOptions} = options
  const {playlists, videosCount} = await syncYoutube({
    logger,
    ...syncOptions,
  })
  const coversCount = await copyCovers({playlists, publicDir})

  logger.info(
    `${videosCount} videos synced, ${coversCount} covers in ${publicDir}`
  )
}

let syncing

/**
 * Wrap a Next.js config so that the YouTube playlists are synced once when
 * `next dev` or `next build` starts.
 *
 * @param {object | ((phase: string, context: object) => object | Promise<object>)} nextConfig
 * @param {import("./options.js").Options} [options]
 */
export const withYoutube = (nextConfig = {}, options = {}) => {
  const paths = {...DEFAULT_PATHS, ...options}
  getPublicPath(paths.publicDir)

  return async (phase, context) => {
    setPaths(paths)

    // Next loads the config again in its workers, which inherit the environment
    const isSynced = syncing || process.env[SYNCED_ENV_NAME]

    if (SYNC_PHASES.includes(phase) && !isSynced) {
      process.env[SYNCED_ENV_NAME] = "1"
      syncing = sync(paths)
    }
    await syncing

    return typeof nextConfig === "function"
      ? nextConfig(phase, context)
      : nextConfig
  }
}
