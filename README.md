<div align="center">
  <h1>youtube-videos-sync</h1>
  <br/>
  <p>
    <img src="./logo.svg" alt="youtube-videos-sync" height="100px">
  </p>
  <br/>

[![Build Status][badge-build]][actions] [![Coverage][badge-coverage]][codecov] [![MIT license][badge-licence]](./LICENCE.md) [![PRs welcome][badge-prs]](./CONTRIBUTING.md) [![Sponsor][badge-sponsor]](#support-this-project)

</div>

---

Use YouTube as a content source. This monorepo holds the packages that keep a local copy of your YouTube playlists, videos and covers up to date, and put all of it in Gatsby, Astro and Next.js sites.

<table>
  <tr>
    <th>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;</th>
    <th align="left">Package</th>
    <th align="left">Version</th>
    <th align="left">Downloads</th>
    <th align="left">Use it for</th>
  </tr>
  <tr>
    <td align="center" valign="middle"><a href="./packages/youtube-videos-sync"><img align="texttop" src=".github/assets/icons/youtube-videos-sync.svg" width="20" height="20" alt="youtube-videos-sync"></a></td>
    <td valign="middle"><a href="./packages/youtube-videos-sync"><img align="texttop" src="https://img.shields.io/static/v1?style=flat-square&label=%20&message=youtube-videos-sync&color=000605&logo=github&logoColor=white&labelColor=000605" alt="youtube-videos-sync"></a></td>
    <td valign="middle"><a href="https://www.npmjs.com/package/youtube-videos-sync"><img align="texttop" src="https://img.shields.io/npm/v/youtube-videos-sync.svg?style=flat-square" alt="npm"></a></td>
    <td valign="middle"><img align="texttop" src="https://img.shields.io/npm/dt/youtube-videos-sync.svg?style=flat-square&label=Downloads" alt="Downloads"></td>
    <td valign="middle">Local cache, covers, playlists</td>
  </tr>
  <tr>
    <td align="center" valign="middle"><a href="./packages/remark-youtube-embed"><img align="texttop" src=".github/assets/icons/remark-youtube-embed.svg" width="20" height="20" alt="remark-youtube-embed"></a></td>
    <td valign="middle"><a href="./packages/remark-youtube-embed"><img align="texttop" src="https://img.shields.io/static/v1?style=flat-square&label=%20&message=remark-youtube-embed&color=000605&logo=github&logoColor=white&labelColor=000605" alt="remark-youtube-embed"></a></td>
    <td valign="middle"><a href="https://www.npmjs.com/package/remark-youtube-embed"><img align="texttop" src="https://img.shields.io/npm/v/remark-youtube-embed.svg?style=flat-square" alt="npm"></a></td>
    <td valign="middle"><img align="texttop" src="https://img.shields.io/npm/dt/remark-youtube-embed.svg?style=flat-square&label=Downloads" alt="Downloads"></td>
    <td valign="middle">Embeds in any remark pipeline</td>
  </tr>
  <tr>
    <td align="center" valign="middle"><a href="./packages/gatsby-source-youtube"><img align="texttop" src=".github/assets/icons/gatsby-source-youtube.svg" width="38" height="20" alt="gatsby-source-youtube"></a></td>
    <td valign="middle"><a href="./packages/gatsby-source-youtube"><img align="texttop" src="https://img.shields.io/static/v1?style=flat-square&label=%20&message=gatsby-source-youtube&color=000605&logo=github&logoColor=white&labelColor=000605" alt="gatsby-source-youtube"></a></td>
    <td valign="middle"><a href="https://www.npmjs.com/package/gatsby-source-youtube"><img align="texttop" src="https://img.shields.io/npm/v/gatsby-source-youtube.svg?style=flat-square" alt="npm"></a></td>
    <td valign="middle"><img align="texttop" src="https://img.shields.io/npm/dt/gatsby-source-youtube.svg?style=flat-square&label=Downloads" alt="Downloads"></td>
    <td valign="middle">Gatsby site</td>
  </tr>
  <tr>
    <td align="center" valign="middle"><a href="./packages/gatsby-remark-youtube"><img align="texttop" src=".github/assets/icons/gatsby-remark-youtube.svg" width="38" height="20" alt="gatsby-remark-youtube"></a></td>
    <td valign="middle"><a href="./packages/gatsby-remark-youtube"><img align="texttop" src="https://img.shields.io/static/v1?style=flat-square&label=%20&message=gatsby-remark-youtube&color=000605&logo=github&logoColor=white&labelColor=000605" alt="gatsby-remark-youtube"></a></td>
    <td valign="middle"><a href="https://www.npmjs.com/package/gatsby-remark-youtube"><img align="texttop" src="https://img.shields.io/npm/v/gatsby-remark-youtube.svg?style=flat-square" alt="npm"></a></td>
    <td valign="middle"><img align="texttop" src="https://img.shields.io/npm/dt/gatsby-remark-youtube.svg?style=flat-square&label=Downloads" alt="Downloads"></td>
    <td valign="middle">Gatsby embeds</td>
  </tr>
  <tr>
    <td align="center" valign="middle"><a href="./packages/astro-loader-youtube"><img align="texttop" src=".github/assets/icons/astro-loader-youtube.svg" width="38" height="20" alt="astro-loader-youtube"></a></td>
    <td valign="middle"><a href="./packages/astro-loader-youtube"><img align="texttop" src="https://img.shields.io/static/v1?style=flat-square&label=%20&message=astro-loader-youtube&color=000605&logo=github&logoColor=white&labelColor=000605" alt="astro-loader-youtube"></a></td>
    <td valign="middle"><a href="https://www.npmjs.com/package/astro-loader-youtube"><img align="texttop" src="https://img.shields.io/npm/v/astro-loader-youtube.svg?style=flat-square" alt="npm"></a></td>
    <td valign="middle"><img align="texttop" src="https://img.shields.io/npm/dt/astro-loader-youtube.svg?style=flat-square&label=Downloads" alt="Downloads"></td>
    <td valign="middle">Astro site</td>
  </tr>
  <tr>
    <td align="center" valign="middle"><a href="./packages/next-youtube"><img align="texttop" src=".github/assets/icons/next-youtube.svg" width="38" height="20" alt="next-youtube"></a></td>
    <td valign="middle"><a href="./packages/next-youtube"><img align="texttop" src="https://img.shields.io/static/v1?style=flat-square&label=%20&message=next-youtube&color=000605&logo=github&logoColor=white&labelColor=000605" alt="next-youtube"></a></td>
    <td valign="middle"><a href="https://www.npmjs.com/package/next-youtube"><img align="texttop" src="https://img.shields.io/npm/v/next-youtube.svg?style=flat-square" alt="npm"></a></td>
    <td valign="middle"><img align="texttop" src="https://img.shields.io/npm/dt/next-youtube.svg?style=flat-square&label=Downloads" alt="Downloads"></td>
    <td valign="middle">Next.js site</td>
  </tr>
</table>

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

[badge-build]: https://img.shields.io/github/actions/workflow/status/cedricdelpoux/youtube-videos-sync/ci.yml?branch=main&style=flat-square
[badge-coverage]: https://img.shields.io/codecov/c/github/cedricdelpoux/youtube-videos-sync/main.svg?style=flat-square
[badge-licence]: https://img.shields.io/badge/license-MIT-blue.svg?style=flat-square
[badge-prs]: https://img.shields.io/badge/PRs-welcome-brightgreen.svg?style=flat-square
[badge-sponsor]: https://img.shields.io/badge/sponsor-%E2%99%A5-ea4aaa.svg?style=flat-square
[actions]: https://github.com/cedricdelpoux/youtube-videos-sync/actions/workflows/ci.yml
[codecov]: https://app.codecov.io/gh/cedricdelpoux/youtube-videos-sync
