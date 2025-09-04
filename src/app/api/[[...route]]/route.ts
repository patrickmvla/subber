import { Hono } from "hono";
import { handle } from "hono/vercel";
import { z } from "zod";
import { zValidator } from "@hono/zod-validator";
// import { kv } from "@vercel/kv";

export const runtime = "edge";

// const TOKEN_CACHE_KEY = "opensubtitles_token";
// const TOKEN_EXPIRATION_SECONDS = 600; // 10 minutes

const getApiToken = async (apiKey: string, username: string, password: string) => {
//   const cacheKey = `${TOKEN_CACHE_KEY}_${username}`;
//   const cachedToken = await kv.get<string>(cacheKey);
//   if (cachedToken) {
//     return cachedToken;
//   }

  const loginRes = await fetch("https://api.opensubtitles.com/api/v1/login", {
    method: "POST",
    headers: { "Content-Type": "application/json", "Api-Key": apiKey },
    body: JSON.stringify({ username, password }),
  });
  if (!loginRes.ok) throw new Error("Failed to log in to OpenSubtitles");
  const loginData = await loginRes.json();
  const newToken = loginData.token;

//   await kv.set(cacheKey, newToken, { ex: TOKEN_EXPIRATION_SECONDS });

  return newToken;
};

const app = new Hono().basePath("/api");

const credentialsSchema = z.object({
  apiKey: z.string().optional(),
  username: z.string().optional(),
  password: z.string().optional(),
});

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const routes = app
  .post(
    "/subtitles",
    zValidator(
      "json",
      z.object({
        hash: z.string(),
        // Add filename to the expected payload
        filename: z.string(),
        credentials: credentialsSchema,
      })
    ),
    async (c) => {
      // Destructure the new filename property
      const { hash, filename, credentials } = c.req.valid("json");
      const apiKey = credentials.apiKey || process.env.OPENSUBTITLES_API_KEY;
      const username = credentials.username || process.env.OPENSUBTITLES_USERNAME;
      const password = credentials.password || process.env.OPENSUBTITLES_PASSWORD;

      if (!apiKey || !username || !password) {
        return c.json({ error: "API credentials not configured" }, 500);
      }
      
      try {
        const token = await getApiToken(apiKey, username, password);
        const searchUrl = new URL(
          "https://api.opensubtitles.com/api/v1/subtitles"
        );
        searchUrl.searchParams.append("moviehash", hash);
        // Add the filename as a query parameter for better results
        searchUrl.searchParams.append("query", filename);
        
        const searchRes = await fetch(searchUrl.toString(), {
          headers: { "Api-Key": apiKey, Authorization: `Bearer ${token}` },
        });

        if (!searchRes.ok) throw new Error("Failed to search for subtitles");
        return c.json(await searchRes.json());
      } catch (error) {
        const message = error instanceof Error ? error.message : "Invalid credentials";
        return c.json({ error: "An error occurred", details: message }, 500);
      }
    }
  )
  .post(
    "/download",
    zValidator(
      "json",
      z.object({
        file_id: z.number(),
        credentials: credentialsSchema,
      })
    ),
    async (c) => {
      const { file_id, credentials } = c.req.valid("json");
      const apiKey = credentials.apiKey || process.env.OPENSUBTITLES_API_KEY;
      const username = credentials.username || process.env.OPENSUBTITLES_USERNAME;
      const password = credentials.password || process.env.OPENSUBTITLES_PASSWORD;

      if (!apiKey || !username || !password) {
        return c.json({ error: "API credentials not configured" }, 500);
      }

      try {
        const token = await getApiToken(apiKey, username, password);
        const downloadReqRes = await fetch(
          "https://api.opensubtitles.com/api/v1/download",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "Api-Key": apiKey,
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ file_id }),
          }
        );

        if (!downloadReqRes.ok)
          throw new Error("Failed to request download link");
        const downloadReqData = await downloadReqRes.json();
        return c.json({ downloadLink: downloadReqData.link });
      } catch (error) {
        const message =
          error instanceof Error ? error.message : "Unknown error";
        return c.json({ error: "An error occurred", details: message }, 500);
      }
    }
  );

export const GET = handle(app);
export const POST = handle(app);

export type AppType = typeof routes;