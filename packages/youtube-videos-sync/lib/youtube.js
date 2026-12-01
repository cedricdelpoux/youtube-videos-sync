import {youtube as createYoutube} from "@googleapis/youtube"

import {PAGE_SIZE, VIDEO_PARTS} from "./options.js"

/**
 * @typedef {import("@googleapis/youtube").youtube_v3.Schema$Playlist} Playlist
 * @typedef {import("@googleapis/youtube").youtube_v3.Schema$Video} Video
 * @typedef {import("@googleapis/youtube").youtube_v3.Youtube} Youtube
 */

/** @param {import("google-auth-library").OAuth2Client} auth */
export const createClient = (auth) => createYoutube({version: "v3", auth})

/** @param {string | string[]} value Ids, as an array or separated with commas */
const toIds = (value) => [value].flat().flatMap((ids) => ids.split(","))

/**
 * The requests that list the playlists: the ones asked for by id, else the
 * ones of each channel (a request takes a single channel), else the ones of
 * the authenticated account. `maxResults` does not go with the `id` filter.
 *
 * @param {{playlistId?: string | string[], channelId?: string | string[]}} filter
 */
const getPlaylistFilters = ({playlistId, channelId}) => {
  if (playlistId) return [{id: toIds(playlistId)}]
  if (channelId) {
    return toIds(channelId).map((id) => ({
      channelId: id,
      maxResults: PAGE_SIZE,
    }))
  }

  return [{mine: true, maxResults: PAGE_SIZE}]
}

/**
 * @param {object} params
 * @param {Youtube} params.youtube
 * @param {{playlistId?: string | string[], channelId?: string | string[]}} params.filter
 * @returns {Promise<Playlist[]>}
 */
export const fetchPlaylists = async ({youtube, filter}) => {
  const playlists = []

  for (const playlistFilter of getPlaylistFilters(filter)) {
    let pageToken

    do {
      const {data} = await youtube.playlists.list({
        part: ["snippet"],
        pageToken,
        ...playlistFilter,
      })

      playlists.push(...(data.items ?? []))
      pageToken = data.nextPageToken
    } while (pageToken)
  }

  return playlists
}

/**
 * The videos of a playlist, in the order of the playlist. A private or deleted
 * video is listed by the playlist but not returned, it is left out.
 *
 * @param {object} params
 * @param {Youtube} params.youtube
 * @param {string} params.playlistId
 * @returns {Promise<Video[]>}
 */
export const fetchPlaylistVideos = async ({youtube, playlistId}) => {
  const videos = []
  let pageToken

  do {
    const {data: playlistData} = await youtube.playlistItems.list({
      part: ["contentDetails"],
      maxResults: PAGE_SIZE,
      playlistId,
      pageToken,
    })
    const ids = (playlistData.items ?? [])
      .map((item) => item.contentDetails?.videoId)
      .filter(Boolean)

    if (ids.length > 0) {
      const {data} = await youtube.videos.list({
        part: VIDEO_PARTS,
        id: ids,
      })
      const videosById = new Map(
        (data.items ?? []).map((video) => [video.id, video])
      )

      videos.push(...ids.map((id) => videosById.get(id)).filter(Boolean))
    }

    pageToken = playlistData.nextPageToken
  } while (pageToken)

  return videos
}
