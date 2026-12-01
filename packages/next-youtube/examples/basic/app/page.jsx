import {getVideos} from "next-youtube/videos"

export default async function Page() {
  const videos = await getVideos()

  return (
    <>
      <h1>Videos</h1>
      <ul>
        {videos.map(({id, title, cover, statistics}) => (
          <li key={id}>
            <a href={`https://www.youtube.com/watch?v=${id}`}>
              {cover && <img src={cover} alt={title} width={200} />}
              {title} ({statistics.viewCount} views)
            </a>
          </li>
        ))}
      </ul>
    </>
  )
}
