import {mkdir, readFile, readdir, rename, rm, writeFile} from "node:fs/promises"
import {basename, dirname, extname, join} from "node:path"

// Kept apart from the cache of a framework, which it empties whenever its
// configuration or its dependencies change
const VERSION = 1

const PLAYLISTS_DIRECTORY = "playlists"
const VIDEOS_DIRECTORY = "videos"
const COVERS_DIRECTORY = "covers"
const STATE_FILE = "state.json"

/** Ids come from YouTube: keep them from naming a file outside the store. */
const toFileName = (id) =>
  String(id)
    .replace(/[^a-zA-Z0-9._-]/g, "-")
    .replace(/^\.+/, "")

/** Like `readdir`, with no entries for a missing directory. */
const readNames = async (directory) => {
  try {
    return await readdir(directory)
  } catch (e) {
    if (e.code === "ENOENT") return []

    throw e
  }
}

const readJson = async (file) => {
  let content

  try {
    content = await readFile(file, "utf8")
  } catch (e) {
    if (e.code === "ENOENT") return null

    throw e
  }

  try {
    return JSON.parse(content)
  } catch {
    throw new Error(`${file} is not valid JSON, delete it to fetch it again`)
  }
}

// Renamed into place so that an interrupted build never leaves a truncated file
const writeJson = async (file, content) => {
  const temporaryFile = `${file}.tmp`

  await mkdir(dirname(file), {recursive: true})
  await writeFile(temporaryFile, JSON.stringify(content))
  await rename(temporaryFile, file)
}

/**
 * The store directory: one file per playlist and per video, the covers, and
 * the order of the playlists.
 *
 * @param {{dir: string}} params
 */
export const createStore = ({dir}) => {
  const playlistsDirectory = join(dir, PLAYLISTS_DIRECTORY)
  const videosDirectory = join(dir, VIDEOS_DIRECTORY)
  const coversDirectory = join(dir, COVERS_DIRECTORY)
  const stateFile = join(dir, STATE_FILE)
  const readFiles = async (directory) =>
    Promise.all(
      (await readNames(directory))
        .filter((name) => extname(name) === ".json")
        .map((name) => readJson(join(directory, name)))
    )

  return {
    dir,
    coversDirectory,

    /** Drop what cannot be reused: the store of another version. */
    async init() {
      const state = await readJson(stateFile)

      if (state && state.version !== VERSION) {
        await rm(dir, {recursive: true, force: true})
      }
    },

    /** @returns {Promise<string[]>} The ids of the playlists, in the order of the last sync */
    async readPlaylistIds() {
      return (await readJson(stateFile))?.playlistIds ?? []
    },

    async writePlaylistIds(playlistIds) {
      await writeJson(stateFile, {version: VERSION, playlistIds})
    },

    async writePlaylist({videos, ...playlist}) {
      await writeJson(
        join(playlistsDirectory, `${toFileName(playlist.id)}.json`),
        {
          ...playlist,
          videoIds: videos.map(({id}) => id),
        }
      )
    },

    async readPlaylists() {
      return readFiles(playlistsDirectory)
    },

    async writeVideo(video) {
      await writeJson(
        join(videosDirectory, `${toFileName(video.id)}.json`),
        video
      )
    },

    async readVideos() {
      return readFiles(videosDirectory)
    },

    /** @returns {Promise<Map<string, string>>} video id -> path of its cover */
    async readCovers() {
      const names = await readNames(coversDirectory)

      return new Map(
        names
          .filter((name) => extname(name) !== ".tmp")
          .map((name) => [
            basename(name, extname(name)),
            join(coversDirectory, name),
          ])
      )
    },

    async prune({playlistIds, videoIds}) {
      const keptPlaylists = new Set(playlistIds.map(toFileName))
      const keptVideos = new Set(videoIds.map(toFileName))
      const pruneDirectory = async (directory, kept) => {
        for (const name of await readNames(directory)) {
          if (!kept.has(basename(name, extname(name)))) {
            await rm(join(directory, name), {recursive: true, force: true})
          }
        }
      }

      await pruneDirectory(playlistsDirectory, keptPlaylists)
      await pruneDirectory(videosDirectory, keptVideos)
      await pruneDirectory(coversDirectory, keptVideos)
    },
  }
}
