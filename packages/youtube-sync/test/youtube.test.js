import {expect, test, vi} from "vitest"

import {fetchPlaylists, fetchPlaylistVideos} from "../lib/youtube.js"

const respond = (data) => vi.fn().mockResolvedValue({data})

test("lists the playlists of the account by default", async () => {
  const list = vi
    .fn()
    .mockResolvedValueOnce({data: {items: [{id: "a"}], nextPageToken: "next"}})
    .mockResolvedValueOnce({data: {items: [{id: "b"}]}})
  const youtube = {playlists: {list}}

  await expect(fetchPlaylists({youtube, filter: {}})).resolves.toEqual([
    {id: "a"},
    {id: "b"},
  ])
  expect(list).toHaveBeenNthCalledWith(1, {
    part: ["snippet"],
    mine: true,
    maxResults: 50,
    pageToken: undefined,
  })
  expect(list).toHaveBeenNthCalledWith(
    2,
    expect.objectContaining({pageToken: "next"})
  )
})

test("lists the playlists by id before the channel", async () => {
  const list = respond({items: []})

  await fetchPlaylists({
    youtube: {playlists: {list}},
    filter: {playlistId: ["a", "b"], channelId: "c"},
  })

  expect(list).toHaveBeenCalledWith({
    part: ["snippet"],
    id: ["a", "b"],
    pageToken: undefined,
  })
})

test("lists the playlists of a channel", async () => {
  const list = respond({items: []})

  await fetchPlaylists({
    youtube: {playlists: {list}},
    filter: {channelId: "c"},
  })

  expect(list).toHaveBeenCalledWith(
    expect.objectContaining({channelId: "c", maxResults: 50})
  )
})

test("lists the playlists of each channel", async () => {
  const list = vi
    .fn()
    .mockResolvedValueOnce({data: {items: [{id: "a"}]}})
    .mockResolvedValueOnce({data: {items: [{id: "b"}]}})

  await expect(
    fetchPlaylists({
      youtube: {playlists: {list}},
      filter: {channelId: "c1,c2"},
    })
  ).resolves.toEqual([{id: "a"}, {id: "b"}])
  expect(list.mock.calls.map(([{channelId}]) => channelId)).toEqual([
    "c1",
    "c2",
  ])
})

test("fetches the videos of a playlist in its order, without the unavailable ones", async () => {
  const youtube = {
    playlistItems: {
      list: vi
        .fn()
        .mockResolvedValueOnce({
          data: {
            items: [
              {contentDetails: {videoId: "v2"}},
              {contentDetails: {videoId: "gone"}},
              {contentDetails: {videoId: "v1"}},
            ],
            nextPageToken: "next",
          },
        })
        .mockResolvedValueOnce({
          data: {items: [{contentDetails: {videoId: "v3"}}]},
        }),
    },
    videos: {
      list: vi
        .fn()
        .mockResolvedValueOnce({data: {items: [{id: "v1"}, {id: "v2"}]}})
        .mockResolvedValueOnce({data: {items: [{id: "v3"}]}}),
    },
  }

  const videos = await fetchPlaylistVideos({youtube, playlistId: "p"})

  expect(videos.map(({id}) => id)).toEqual(["v2", "v1", "v3"])
  expect(youtube.videos.list).toHaveBeenNthCalledWith(1, {
    part: ["snippet", "statistics", "localizations", "recordingDetails"],
    id: ["v2", "gone", "v1"],
  })
})

test("does not ask for the videos of an empty playlist", async () => {
  const youtube = {
    playlistItems: {list: respond({})},
    videos: {list: vi.fn()},
  }

  await expect(
    fetchPlaylistVideos({youtube, playlistId: "p"})
  ).resolves.toEqual([])
  expect(youtube.videos.list).not.toHaveBeenCalled()
})
