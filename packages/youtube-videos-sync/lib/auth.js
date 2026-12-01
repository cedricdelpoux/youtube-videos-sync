import GoogleOAuth2 from "google-oauth2-env-vars"

const TOKEN_VAR = "YOUTUBE_TOKEN"

/**
 * Build a Google client from the GOOGLE_OAUTH_CLIENT_ID,
 * GOOGLE_OAUTH_CLIENT_SECRET and YOUTUBE_TOKEN environment variables, read
 * from `.env` when it exists.
 */
export const getAuth = () => new GoogleOAuth2({token: TOKEN_VAR}).getAuth()

/** Generate YOUTUBE_TOKEN. */
export const generateToken = async () => {
  await new GoogleOAuth2({
    scope: ["https://www.googleapis.com/auth/youtube.readonly"],
    token: TOKEN_VAR,
    apis: ["youtube.googleapis.com"],
  }).generateEnvVars()
}
