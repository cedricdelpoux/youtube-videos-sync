import GoogleOAuth2 from "google-oauth2-env-vars"
import {beforeEach, expect, test, vi} from "vitest"

import {generateToken, getAuth} from "../lib/auth.js"

const {mockGetAuth, mockGenerateEnvVars} = vi.hoisted(() => ({
  mockGetAuth: vi.fn(),
  mockGenerateEnvVars: vi.fn(),
}))

vi.mock("google-oauth2-env-vars", () => ({
  default: vi.fn(function () {
    this.getAuth = mockGetAuth
    this.generateEnvVars = mockGenerateEnvVars
  }),
}))

beforeEach(() => {
  vi.clearAllMocks()
})

test("builds a client from the YOUTUBE_TOKEN variable", async () => {
  mockGetAuth.mockResolvedValue("client")

  await expect(getAuth()).resolves.toBe("client")
  expect(GoogleOAuth2).toHaveBeenCalledWith({token: "YOUTUBE_TOKEN"})
})

test("generates a token that reads YouTube", async () => {
  await generateToken()

  expect(GoogleOAuth2).toHaveBeenCalledWith({
    scope: ["https://www.googleapis.com/auth/youtube.readonly"],
    token: "YOUTUBE_TOKEN",
    apis: ["youtube.googleapis.com"],
  })
  expect(mockGenerateEnvVars).toHaveBeenCalled()
})
