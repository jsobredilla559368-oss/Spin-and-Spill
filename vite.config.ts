import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import react from "@vitejs/plugin-react";
import { defineConfig, type Plugin } from "vite";

const ROOT_DATA_FILES = [
  "questions.json",
  "penalties.json",
  "challenges.json",
  "kingDares.json",
  "carrotBluffs.json",
  "singSongs.json",
  "singTwists.json",
  "impressions.json",
  "wildcards.json"
] as const;

/**
 * Serves root questions.json and penalties.json in dev mode and copies them
 * directly into dist/ during production builds so root JSON remains canonical.
 */
function serveRootDataJson(): Plugin {
  const rootDir = process.cwd();
  return {
    name: "serve-root-data-json",
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const cleanUrl = (req.url || "").split("?")[0].replace(/^\//, "");
        if ((ROOT_DATA_FILES as readonly string[]).includes(cleanUrl)) {
          const content = readFileSync(resolve(rootDir, cleanUrl), "utf8");
          res.setHeader("Content-Type", "application/json; charset=utf-8");
          res.setHeader("Cache-Control", "no-store");
          res.end(content);
          return;
        }
        next();
      });
    },
    generateBundle() {
      for (const fileName of ROOT_DATA_FILES) {
        this.emitFile({
          type: "asset",
          fileName,
          source: readFileSync(resolve(rootDir, fileName), "utf8")
        });
      }
    }
  };
}

export default defineConfig({
  base: "/",
  plugins: [react(), serveRootDataJson()]
});
