# youtube-videos-sync monorepo

npm workspaces monorepo. The ESM packages (`youtube-videos-sync`, `remark-youtube-embed`, `astro-loader-youtube`, `next-youtube`) are ESM checked with tsc (JSDoc types), the Gatsby packages are CommonJS JavaScript. Node >= 22.12.

## Layout

- `packages/youtube-videos-sync`: the core, ESM with JSDoc types built into the git-ignored `types/`, tested with vitest. It owns everything that touches the YouTube Data API and the filesystem: auth and token (`google-oauth2-env-vars`, the `YOUTUBE_TOKEN` variable), the playlists of an account, a channel or a list of ids, their videos, the covers and the store. Frameworks inject a logger (`{info, warn, error}`) and read the returned playlists. Its CLI bins are `youtube-videos-sync` and `youtube-videos-sync-token`. `youtube-videos-sync/store` reads the store without loading the API client.
- `packages/gatsby-source-youtube`: the Gatsby plugin, a thin adapter over `youtube-videos-sync` (options, nodes, schema), loaded with `import()` in `utils/source-nodes.js`. It is the former `gatsby-source-youtube` repository: its options, its `YoutubeVideo` and `YoutubePlaylist` nodes and their fields did not change, the site `cedricdelpoux.fr` queries them. Its `examples/basic` is a Gatsby site with its own tooling, it is not a workspace.
- `packages/remark-youtube-embed`: the framework-agnostic remark plugin (`transformYoutubeLinks` on an mdast tree, or the unified plugin) that turns a paragraph holding a single YouTube link, whose text contains "embed", into an iframe (HTML or `output: "mdx"` nodes, or the markup of a `render` function). ESM with JSDoc types built into the git-ignored `types/`, tested with vitest. It makes no request. Its `examples/basic` holds two scripts (unified and MDX), it is not a workspace.
- `packages/gatsby-remark-youtube`: the Gatsby adapter of `remark-youtube-embed`: it passes its own `render` (the markup the plugin always produced, cached by URL) and `keepParagraph`, so its output did not change. CommonJS, tested with vitest, with an `examples/basic` site.
- `packages/astro-loader-youtube`: the Astro content loader over `youtube-videos-sync` (one entry per video, covers optimised by Astro). Its `examples/basic` site installs the loader as a copy (`install-links=true`), because Astro fails on a symlinked one.
- `packages/next-youtube`: the Next.js adapter over `youtube-videos-sync`. `withYoutube()` syncs once when `next dev` or `next build` starts and copies the covers to `public/`, `next-youtube/videos` reads the synced store.
- The examples are not workspaces, their lockfiles are git-ignored, and they read the Google credentials from their own git-ignored `.env`.
- Shared at the root: `eslint.config.js` (one flat config with per-package overrides), `.prettierrc`, `.prettierignore`, `.editorconfig`, `.npmrc`, `.github/`, `.changeset/`, and the single `package-lock.json`.
- The dev dependencies shared by the packages (eslint, prettier, typescript, vitest, coverage, `@types/node`, globals) live in the root `package.json`. A package declares only its own.
- Each package keeps its own `LICENCE.md` copy because npm packs it from the package folder.
- The repository is `cedricdelpoux/youtube-videos-sync` on GitHub (formerly `gatsby-source-youtube`), the `repository.url` of every package points to it.
- Internal dependency ranges (`youtube-videos-sync: ^1.0.0`) stay as they are: npm links the workspace packages while the versions satisfy the ranges.

## Store

`youtube-videos-sync` keeps everything in one folder, `.youtube` by default (`storeDir`), kept apart from the cache of a framework:

- `state.json`: the version of the layout and the ids of the playlists, in the order of the last sync. A store of another version is emptied.
- `playlists/<id>.json`: the playlist as YouTube returns it, with the `videoIds` it holds.
- `videos/<id>.json`: the video as YouTube returns it (`snippet`, `statistics`, `localizations`, `recordingDetails`).
- `covers/<id>.<ext>`: the largest thumbnail of the video. A cover is downloaded once, delete the folder to fetch them again.

Playlists and videos are fetched again by every sync: the statistics change, and a list costs one quota unit per page of 50. What a sync no longer finds is pruned, except when it finds no playlist at all.

## Logos

Each package has a `logo.svg` (the README header) and a table icon in `.github/assets/icons/<package>.svg` (the root README table). The root `logo.svg` is the `youtube-videos-sync` one. The family copies the google-docs-sync geometry and only swaps the base mark.

- The base mark is the neutral tile of google-docs-sync: a 224 px square (`rx` 56) filled with `#9AA0A6` at 25% opacity. The official YouTube play button (red `#FF0000` rounded rectangle, white triangle, 28.57 × 20 in its own units) sits inside it at `translate(32 56) scale(5.6)`, 160 × 112 px, centred on the tile. It is 71% of the tile width rather than the doc's 0.75 height, because it is wide: that keeps about 12 px between it and the badge gaps.
- Badges are discs of radius 51 centred on the tile corners, (224, 224) and (0, 224), each with a transparent gap of radius 65 cut into the tile. Bottom-right is the feature, bottom-left the framework, only on framework packages. Every logo uses `viewBox="-53 -2 330 279"`.
- Features: `youtube-videos-sync` is sync `#0969DA`. `gatsby-source-youtube`, `astro-loader-youtube` and `next-youtube` get their framework (Gatsby `#639`, Astro and Next on the neutral grey `#3D444D` at 90%) bottom-left and sync bottom-right. `gatsby-remark-youtube` gets Gatsby and the grey Markdown badge, like `gatsby-remark-strava`. `remark-youtube-embed` has only the grey Markdown badge bottom-right, like `remark-strava`.
- Table icons use `viewBox="0 0 102 102"` for one disc and `0 0 194 102` for two (framework disc at `translate(0 0)`, feature disc at `translate(92 0)`, a gap of radius 59 centred on `cx` 143 cut out of the framework disc), shown 20 px tall in the HTML table of the root README.

## Examples

The example sites are not workspaces: each one installs on its own with `npm install` in its folder (its `package-lock.json` is git-ignored).

- The Gatsby ones load the plugins by path in `gatsby-config.js` (`require.resolve("../..")`) instead of declaring them as dependencies, and set `NODE_OPTIONS=--no-deprecation` in their scripts (the `punycode` deprecation of `uri-js` and `node-fetch` 2, pulled by Gatsby, would show up as `ERROR UNKNOWN` on every build). They declare `react` and `react-dom` ^18 directly (Gatsby 5), and `allowScripts` in their `package.json`.
- Each one pins its dev server to its own port: `gatsby-source-youtube/examples/basic` 8112, `gatsby-remark-youtube/examples/basic` 8113, `astro-loader-youtube/examples/basic` 8114 and `next-youtube/examples/basic` 8115. Astro (`strictPort`) and Next.js fail when the port is busy, Gatsby offers another one.
- The Astro example installs the loader as a copy (`install-links=true`), so its `package.json` overrides `youtube-videos-sync` with `file:../../../youtube-videos-sync`: the copy of the loader would otherwise fetch the core from npm, where a version not published yet is missing. The override stays valid after the publication.
- The `remark-youtube-embed` example is two Node scripts (`npm start` for the unified pipeline, `npm run mdx` for MDX), with no dev server and so no port. It installs the package as a copy (`install-links=true`).
- Their `.env` and store folder (`.youtube`) are git-ignored. `.env` holds `GOOGLE_OAUTH_CLIENT_ID`, `GOOGLE_OAUTH_CLIENT_SECRET` and `YOUTUBE_TOKEN`, generated by `youtube-videos-sync-token`. The `gatsby-remark-youtube` example needs none.

## Commands

Run from the root.

- `npm install`: install everything and link the packages. With npm 10, a fresh resolution without a lock fails on the gatsby peer dependencies (npm bug): use npm 11 (`npx npm@11 install`) when the lock needs to be regenerated.
- `npm run lint`: builds the types first, then runs `eslint` in each package (and `tsc --noEmit` in the ES module ones), then `prettier --check .` at the root.
- `npm test`: runs each package test script (vitest). Each one writes `coverage/lcov.info`, git-ignored and not packed. The tests only write in temporary folders.
- `npm run build`: `tsc` in the ES module packages, it writes the git-ignored `types/` folder.
- `npm run format`: `prettier --write .`.
- `npm pack --dry-run -w <package>`: check the published files.

## Commits and releases

Commits, versioning and publishing follow the `open-source` skill: the package name as scope, one release commit per bumped package, versioned locally and pushed to `main`.

- Independent versions with changesets (`.changeset/config.json`, base branch `main`). A change to a package comes with a changeset: `npm run changeset`.
- `.github/workflows/release.yml` only publishes: it runs `npm run release` (`changeset publish`) with the `NPM_TOKEN` secret and `NPM_CONFIG_PROVENANCE=true`, for the versions npm does not have yet. The packages show the user as publisher and keep the provenance badge. There is no trusted publisher on purpose: with one, npm would publish as "GitHub Actions". A guard step fails the run when a changeset is pending, so the action never versions, commits or opens a pull request.
- `NPM_TOKEN` is a granular npm access token (read and write on all packages, bypass two-factor authentication), which expires after 90 days at most: when a release fails with an authentication error, create a new one and run `gh secret set NPM_TOKEN -R cedricdelpoux/youtube-videos-sync`. A token can create a new package, so a new package is published by the workflow like the others.
- Tags are `<package>@<version>`. The packages imported with their history had no tag before the merge, the gatsby plugins start at `gatsby-source-youtube@3.0.0` and `gatsby-remark-youtube@2.0.0`.
- `.github/workflows/ci.yml` runs lint and tests on Node 22 and 24 (Gatsby 5 does not support Node 26). The Node 24 job uploads the `coverage/lcov.info` of each package to Codecov, one flag per package (`codecov.yml`, informational statuses, `carryforward`), with the `CODECOV_TOKEN` secret and `fail_ci_if_error: false`.
