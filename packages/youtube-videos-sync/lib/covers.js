import {mkdir, rename, writeFile} from "node:fs/promises"
import {dirname, extname, join} from "node:path"

const SIZES = ["maxres", "standard", "high", "medium", "default"]

const EXTENSIONS = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/gif": "gif",
}

/**
 * The largest thumbnail of a video.
 *
 * @param {import("./youtube.js").Video} video
 * @returns {string | null} Its URL
 */
export const getCoverUrl = ({snippet}) => {
  const thumbnails = snippet?.thumbnails ?? {}
  const size = SIZES.find((name) => thumbnails[name]?.url)

  return size ? thumbnails[size].url : null
}

const getExtension = ({response, url}) =>
  EXTENSIONS[response.headers.get("content-type")?.split(";")[0] ?? ""] ??
  (extname(new URL(url).pathname).slice(1) || "jpg")

/**
 * Download a cover into `directory`, named after the video.
 *
 * @param {object} params
 * @param {string} params.url
 * @param {string} params.directory
 * @param {string} params.id The id of the video
 * @returns {Promise<string>} The path of the file
 */
export const downloadCover = async ({url, directory, id}) => {
  const response = await fetch(url)

  if (!response.ok) {
    throw new Error(`${url} answered ${response.status}`)
  }

  const file = join(directory, `${id}.${getExtension({response, url})}`)
  const temporaryFile = `${file}.tmp`

  await mkdir(dirname(file), {recursive: true})
  await writeFile(temporaryFile, Buffer.from(await response.arrayBuffer()))
  await rename(temporaryFile, file)

  return file
}
