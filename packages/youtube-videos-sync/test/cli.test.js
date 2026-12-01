import {beforeEach, expect, test, vi} from "vitest"

import {runCli} from "../lib/cli.js"
import {syncYoutube} from "../lib/sync.js"

vi.mock("../lib/sync.js", () => ({syncYoutube: vi.fn()}))

const logger = {info: vi.fn(), warn: vi.fn(), error: vi.fn()}

beforeEach(() => {
  vi.clearAllMocks()
  syncYoutube.mockResolvedValue({
    playlists: [{}, {}],
    videosCount: 5,
    coversCount: 4,
    downloadedCoversCount: 3,
  })
})

test("syncs with the options it is given", async () => {
  await runCli(
    [
      "--playlist-id",
      "p1",
      "--channel-id",
      "c1",
      "--store-dir",
      "store",
      "--skip-covers",
      "--debug",
    ],
    {env: {}, logger}
  )

  expect(syncYoutube).toHaveBeenCalledWith({
    logger,
    playlistId: "p1",
    channelId: "c1",
    storeDir: "store",
    skipCovers: true,
    debug: true,
  })
  expect(logger.info).toHaveBeenCalledWith(
    "2 playlists, 5 videos and 4 covers (3 downloaded)"
  )
})

test("reads the ids from the environment", async () => {
  await runCli([], {
    env: {YOUTUBE_PLAYLIST_ID: "p2", YOUTUBE_CHANNEL_ID: "c2"},
    logger,
  })

  expect(syncYoutube).toHaveBeenCalledWith(
    expect.objectContaining({playlistId: "p2", channelId: "c2"})
  )
})

test("prints the usage", async () => {
  await runCli(["--help"], {env: {}, logger})

  expect(syncYoutube).not.toHaveBeenCalled()
  expect(logger.info).toHaveBeenCalledWith(
    expect.stringContaining("Usage: youtube-videos-sync")
  )
})
