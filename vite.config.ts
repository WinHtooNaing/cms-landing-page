import { resolve } from "node:path"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import aiShoppingAssistantHandler from "./api/ai-shopping-assistant.js"
import { defineConfig, loadEnv } from "vite"

// https://vite.dev/config/
export default defineConfig(({ mode }) => ({
  plugins: [
    react(),
    tailwindcss(),
    {
      name: "local-ai-shopping-assistant-api",
      configureServer(server) {
        const env = loadEnv(mode, process.cwd(), "")
        if (env.GROQ_API_KEY && !process.env.GROQ_API_KEY) {
          process.env.GROQ_API_KEY = env.GROQ_API_KEY
        }
        if (env.GROQ_MODEL && !process.env.GROQ_MODEL) {
          process.env.GROQ_MODEL = env.GROQ_MODEL
        }

        server.middlewares.use(
          "/api/ai-shopping-assistant",
          async (request, response, next) => {
            if (request.method !== "POST") {
              next()
              return
            }

            try {
              let body = ""
              for await (const chunk of request) {
                body += String(chunk)
                if (body.length > 32_000) {
                  response.statusCode = 413
                  response.setHeader("Content-Type", "application/json")
                  response.end(JSON.stringify({ error: "The request is too large." }))
                  return
                }
              }

              const apiResponse = await aiShoppingAssistantHandler(
                new Request("http://localhost/api/ai-shopping-assistant", {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body,
                })
              )
              response.statusCode = apiResponse.status
              apiResponse.headers.forEach((value, name) => {
                response.setHeader(name, value)
              })
              response.end(await apiResponse.text())
            } catch (error) {
              next(
                error instanceof Error
                  ? error
                  : new Error("The local AI assistant API failed.")
              )
            }
          }
        )
      },
    },
  ],
  resolve: {
    alias: {
      "@": resolve(import.meta.dirname, "./src"),
    },
  },
}))
