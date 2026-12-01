import {defineCollection} from "astro:content"
import {createYoutubeSchema, youtubeLoader} from "astro-loader-youtube"

const videos = defineCollection({
  loader: youtubeLoader(),
  schema: ({image}) => createYoutubeSchema({image}),
})

export const collections = {videos}
