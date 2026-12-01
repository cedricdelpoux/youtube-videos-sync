<div align="center">
  <h1>youtube-videos-sync</h1>
  <br/>
  <p>
    <img src="./logo.svg" alt="youtube-videos-sync" height="100px">
  </p>
  <br/>

[![Npm][badge-npm]][npm]
[![Build Status][badge-build]][actions]
[![Coverage][badge-coverage]][codecov]
[![Downloads][badge-downloads]][npm]
[![PRs welcome][badge-prs]][contributing]
[![MIT license][badge-licence]][licence]
[![Sponsor][badge-sponsor]][sponsor]

</div>

---

`youtube-videos-sync` keeps a local copy of your [YouTube](https://www.youtube.com/) playlists, their videos and their covers up to date.

It powers [gatsby-source-youtube](https://github.com/cedricdelpoux/gatsby-source-youtube/tree/main/packages/gatsby-source-youtube), [astro-loader-youtube](https://github.com/cedricdelpoux/astro-loader-youtube/tree/main/packages/astro-loader-youtube) and [next-youtube](https://github.com/cedricdelpoux/next-youtube/tree/main/packages/next-youtube), and it works without a framework too, for any static site generator or script.

## Features

- The playlists of your account, of a channel, or the ones you list by id
- The videos of each playlist, in the order of the playlist, with their snippet, statistics, localizations and recording details
- The largest cover of each video, downloaded once
- A store you own, with one JSON file per playlist and per video
- Token generation and refresh, with the `YOUTUBE_TOKEN` variable of your `.env` file

## Installation

It requires Node.js 22.12 or later. Download the package from the npm registry:

```shell
npm install youtube-videos-sync
```

## Token generation

The sync needs 3 variables, in the environment or in a `.env` file.

<p><details><summary>Preview variables</summary>

```dotenv
GOOGLE_OAUTH_CLIENT_ID=2...m.apps.googleusercontent.com
GOOGLE_OAUTH_CLIENT_SECRET=Q...axL
YOUTUBE_TOKEN={"access_token":"ya...J0","refresh_token":"1..mE","scope":"https://www.googleapis.com/auth/youtube.readonly","token_type":"Bearer","expiry_date":1598284554759}
```

</details></p>

Run the following command at the root of your project to generate them:

```shell
npx youtube-videos-sync-token
```

The command walks you through the setup in the terminal:

1. Enable the YouTube Data API v3 in the [Google Cloud console](https://console.cloud.google.com/apis/library).
2. Create an OAuth 2.0 client of type "Desktop app", and paste its `Client ID` and `Client secret` when asked.
3. Authorize the application in your browser.

The variables are written to your `.env` file, which you should add to your `.gitignore`. The token can read your YouTube account (`youtube.readonly`). The generation is done by [google-oauth2-env-vars](https://github.com/cedricdelpoux/google-docs-sync/tree/main/packages/google-oauth2-env-vars), which tells more about what the command does.

## Usage

### Node API

```js
import {syncYoutube} from "youtube-videos-sync"

const {playlists, videosCount} = await syncYoutube({
  // Optional: the playlists to sync, the ones of your account by default
  playlistId: "PLxxxxxxxx",
})

for (const {id, snippet, videos} of playlists) {
  console.log(snippet.title, videos.length)
}
```

The Google variables are read from the environment and from the `.env` file of the current directory. Pass your own Google client with the `auth` option to skip them.

`readYoutube()` reads what the last sync stored, without any request:

```js
import {readYoutube} from "youtube-videos-sync/store"

const playlists = await readYoutube({storeDir: ".youtube"})
```

Each playlist is returned as YouTube describes it, with its `videos`. Each video is returned as YouTube describes it, with a `cover`: the path of its image in the store, or `null`.

### Command line

```shell
npx youtube-videos-sync --playlist-id PLxxxxxxxx --debug
```

| Option                | Description                                             |
| --------------------- | ------------------------------------------------------- |
| `--playlist-id <ids>` | Comma-separated playlist ids (or `YOUTUBE_PLAYLIST_ID`) |
| `--channel-id <ids>`  | Comma-separated channel ids (or `YOUTUBE_CHANNEL_ID`)   |
| `--store-dir <dir>`   | Where everything is kept, `.youtube` by default         |
| `--skip-covers`       | Leave the covers out                                    |
| `--debug`             | Log the progress of every step                          |

The command reads your `.env` file.

### Options

| Option       | Default    | Description                                                                                     |
| ------------ | ---------- | ----------------------------------------------------------------------------------------------- |
| `playlistId` |            | The id(s) of the playlists to sync, found in their URL: `youtube.com/playlist?list=PLAYLIST_ID` |
| `channelId`  |            | The id(s) of the channels whose playlists are synced. Ignored when `playlistId` is set          |
| `storeDir`   | `.youtube` | Directory the playlists, the videos and the covers are kept in                                  |
| `skipCovers` | `false`    | Leave the covers out                                                                            |
| `debug`      | `false`    | Log the progress of every step                                                                  |
| `auth`       |            | A Google `OAuth2Client`, built from the environment variables by default                        |
| `logger`     | `console`  | Receives the messages of the sync, as `{info, warn, error}`                                     |

Without `playlistId` and `channelId`, the playlists of the account that generated the token are synced. The ids can be a string, separated with commas, or an array.

## Store

Everything is kept in `storeDir`:

```text
.youtube/
  state.json          layout version and the order of the playlists
  playlists/<id>.json the playlist, with the ids of its videos
  videos/<id>.json    the video: snippet, statistics, localizations, recording details
  covers/<id>.jpg     the largest thumbnail of the video
```

Add the folder to your `.gitignore`. A sync fetches the playlists and the videos again, because their statistics change, and downloads only the covers it does not have: delete `covers` to download them again. What a sync no longer finds is removed from the store, unless it finds no playlist at all.

## Quota

The YouTube Data API gives 10,000 units a day by default, and a request to list playlists, playlist items or videos costs 1 unit. A sync costs one request per 50 playlists, and two per 50 videos of each playlist.

## Support this project

<p align="center">
  <a href="https://github.com/cedricdelpoux"><img src="https://images.weserv.nl/?url=github.com/cedricdelpoux.png&w=128&h=128&fit=cover&mask=circle" width="64" height="64" alt="Cédric Delpoux"></a>
</p>

<p align="center">
  Hi, I'm <a href="https://cedricdelpoux.fr/en">Cédric</a>.<br>
  Between my three kids, I maintain <a href="https://github.com/cedricdelpoux?tab=repositories">open source projects</a> during my free time.<br>
  If my work is useful to you, a star, a one-time tip or a monthly sponsorship all help a lot.<br>
  Thank you very much!
</p>

<p align="center">
  <a href="https://thanks.dev/u/gh/cedricdelpoux"><img src="https://img.shields.io/badge/thanks.dev-000000?style=for-the-badge&logo=data:image/svg%2bxml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHZpZXdCb3g9IjAgMCAyNCAyMCI%2BPHBhdGggZmlsbD0ibm9uZSIgc3Ryb2tlPSIjZmZmIiBzdHJva2Utd2lkdGg9IjIuNiIgZD0iTTkgMkM2IDIgNS41IDMgNS41IDUuNVY4QzUuNSA5LjMgNC41IDEwIDIgMTBDNC41IDEwIDUuNSAxMC43IDUuNSAxMlYxNC41QzUuNSAxNyA2IDE4IDkgMThNMTUgMkMxOCAyIDE4LjUgMyAxOC41IDUuNVY4QzE4LjUgOS4zIDE5LjUgMTAgMjIgMTBDMTkuNSAxMCAxOC41IDEwLjcgMTguNSAxMlYxNC41QzE4LjUgMTcgMTggMTggMTUgMTgiLz48L3N2Zz4%3D" alt="thanks.dev"></a>
  <a href="https://github.com/sponsors/cedricdelpoux"><img src="https://img.shields.io/badge/GitHub%20Sponsors-ea4aaa?style=for-the-badge&logo=githubsponsors&logoColor=white" alt="GitHub Sponsors"></a>
  <a href="https://ko-fi.com/cedricdelpoux"><img src="https://img.shields.io/badge/Ko--fi-FF5E5B?style=for-the-badge&logo=kofi&logoColor=white" alt="Ko-fi"></a>
  <a href="https://paypal.me/cedricdelpoux"><img src="https://img.shields.io/badge/PayPal-00457C?style=for-the-badge&logo=paypal&logoColor=white" alt="PayPal"></a>
</p>

[badge-npm]: https://img.shields.io/npm/v/youtube-videos-sync.svg?style=flat-square
[badge-downloads]: https://img.shields.io/npm/dt/youtube-videos-sync.svg?style=flat-square
[badge-build]: https://img.shields.io/github/actions/workflow/status/cedricdelpoux/youtube-videos-sync/ci.yml?branch=main&style=flat-square
[badge-coverage]: https://img.shields.io/codecov/c/github/cedricdelpoux/youtube-videos-sync/main.svg?flag=youtube-videos-sync&style=flat-square
[badge-prs]: https://img.shields.io/badge/PRs-welcome-brightgreen.svg?style=flat-square
[badge-licence]: https://img.shields.io/badge/license-MIT-blue.svg?style=flat-square
[badge-sponsor]: https://img.shields.io/badge/sponsor-%E2%99%A5-ea4aaa.svg?style=flat-square
[npm]: https://www.npmjs.com/package/youtube-videos-sync
[actions]: https://github.com/cedricdelpoux/youtube-videos-sync/actions/workflows/ci.yml
[codecov]: https://app.codecov.io/gh/cedricdelpoux/youtube-videos-sync/tree/main/packages/youtube-videos-sync
[contributing]: https://github.com/cedricdelpoux/youtube-videos-sync/blob/main/CONTRIBUTING.md
[licence]: https://github.com/cedricdelpoux/youtube-videos-sync/blob/main/LICENCE.md
[sponsor]: #support-this-project
