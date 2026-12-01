# Contributing

Pull requests are welcome. For bugs and feature requests, please [create an issue](https://github.com/cedricdelpoux/youtube-videos-sync/issues).

The repository uses npm workspaces and Node.js 22.12 or later:

```shell
npm install
npm test          # or npm test -w <package>
npm run lint
npm run format
npm run changeset # describe your change, it drives the release
```

With npm 10, a fresh resolution without a lock file fails on the Gatsby peer dependencies because of an npm bug. Use npm 11 (`npx npm@11 install`) when the lock file needs to be regenerated.

Every change to a package comes with a changeset. The maintainer versions the packages locally and pushes the result to `main`, and the `Release` workflow then publishes the new versions to npm.

## Examples

The examples are sites that use the packages of the repository. They are not workspaces: run `npm install` in one of them, put the Google variables (`GOOGLE_OAUTH_CLIENT_ID`, `GOOGLE_OAUTH_CLIENT_SECRET` and `YOUTUBE_TOKEN`) in its `.env` file, then start it. Each one pins its dev server to its own port:

| Example                                | Port |
| -------------------------------------- | ---- |
| `gatsby-source-youtube/examples/basic` | 8112 |
| `gatsby-remark-youtube/examples/basic` | 8113 |
| `astro-loader-youtube/examples/basic`  | 8114 |
| `next-youtube/examples/basic`          | 8115 |

Gatsby has no strict port option, so it offers another port when the pinned one is busy. Astro and Next.js fail instead.

## Commit messages

Commit messages follow [Conventional Commits](https://www.conventionalcommits.org): `type: subject`, for example `fix:`, `feat:`, `chore:` or `docs:`. The subject starts with a verb in the imperative mood, such as `fix: refresh the token before it expires`.

When a commit touches a single package, use the package name as the scope, for example `fix(youtube-videos-sync): create the folder of the covers`. A commit that spans several packages or only root files has no scope.
