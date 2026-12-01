import {resolve} from "node:path"

import {getAuth} from "./auth.js"
import {downloadCover, getCoverUrl} from "./covers.js"
import {createLimit} from "./create-limit.js"
import {DEFAULT_OPTIONS} from "./options.js"
import {assemble} from "./read.js"
import {createStore} from "./store.js"
import {createClient, fetchPlaylists, fetchPlaylistVideos} from "./youtube.js"

const COVER_DOWNLOADS_AT_ONCE = 5

/**
 * Sync the playlists of a channel or an account, their videos and their
 * covers to `storeDir`.
 *
 * @param {import("./options.js").SyncOptions} options
 */
export async function syncYoutube({auth, logger = console, ...userOptions}) {
  const options = {...DEFAULT_OPTIONS, ...userOptions}
  const debug = (message) => options.debug && logger.info(message)
  const store = createStore({dir: resolve(options.storeDir)})

  await store.init()

  const youtube = createClient(auth || (await getAuth()))
  const playlists = await fetchPlaylists({youtube, filter: options})

  debug(`${playlists.length} playlists found`)

  const videosById = new Map()
  const storedPlaylists = []

  for (const playlist of playlists) {
    const videos = await fetchPlaylistVideos({youtube, playlistId: playlist.id})

    debug(`"${playlist.snippet?.title}": ${videos.length} videos`)
    videos.forEach((video) => videosById.set(video.id, video))
    storedPlaylists.push({...playlist, videoIds: videos.map(({id}) => id)})
    await store.writePlaylist({...playlist, videos})
  }

  for (const video of videosById.values()) {
    await store.writeVideo(video)
  }

  const covers = await store.readCovers()
  let downloadedCoversCount = 0

  if (!options.skipCovers) {
    const limit = createLimit(COVER_DOWNLOADS_AT_ONCE)

    await Promise.all(
      [...videosById.values()].map((video) => {
        const url = getCoverUrl(video)

        if (covers.has(video.id) || !url) return undefined

        return limit(async () => {
          try {
            covers.set(
              video.id,
              await downloadCover({
                url,
                directory: store.coversDirectory,
                id: video.id,
              })
            )
            downloadedCoversCount++
          } catch (e) {
            logger.warn(`Cover of ${video.id} not downloaded: ${e.message}`)
          }
        })
      })
    )
  }

  // An empty listing is more likely a wrong filter than an emptied account
  if (playlists.length > 0) {
    await store.writePlaylistIds(playlists.map(({id}) => id))
    await store.prune({
      playlistIds: playlists.map(({id}) => id),
      videoIds: [...videosById.keys()],
    })
  }

  return {
    playlists: assemble({stored: storedPlaylists, videosById, covers}),
    videosCount: videosById.size,
    coversCount: covers.size,
    downloadedCoversCount,
  }
}
