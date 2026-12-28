import fs from "fs"
import path from "path"
import pLimit from "p-limit"
import { fetch } from "undici"

import defaultUrls from "./extract-holiday-logos-downloadable.js"

const overwrite = false
const limit = pLimit(10)
const urlsFilePath = process.argv[2]

const urls = urlsFilePath
  ? JSON.parse(fs.readFileSync(urlsFilePath, "utf8"))
  : defaultUrls

const dir = "downloads/"

const success = []
const failure = []

process.on("exit", () => {
  fs.writeFileSync(dir + "stdout.txt", success.sort().join("\n") + "\n")
  fs.writeFileSync(dir + "stderr.txt", failure.sort().join("\n") + "\n")
})

async function downloadFile({ url, isArchive }) {
  const parsedURL = new URL(url)

  const filePath =
    dir +
    parsedURL.hostname +
    parsedURL.pathname +
    (parsedURL.pathname.match(/\.(png|svg|gif)$/) ? "" : "#.png")

  const exist = fs.existsSync(filePath)

  if (!overwrite && exist) {
    success.push("Done: " + filePath)
    console.log("Already exists: " + filePath)
    return
  }

  if (!exist) {
    fs.mkdirSync(path.dirname(filePath), { recursive: true })
  }

  const prefix = isArchive ? "https://web.archive.org/web/2/" : ""

  try {
    const headers = { "sec-fetch-site": "same-origin" }

    const res = await fetch(prefix + url, { headers })

    if (!res.ok) {
      const msg = "HTTP " + res.status + " : " + url
      failure.push(msg)
      console.error(msg)
      return
    }

    const bytes = await res.bytes()
    fs.writeFileSync(filePath, bytes)

    success.push("Done: " + filePath)
    console.log("Downloaded: " + filePath)
  } catch (err) {
    const msg = "Error :" + url + "\n" + err.message
    failure.push(msg)
    console.error(msg)
  }
}

await Promise.all(urls.map((url) => limit(() => downloadFile(url))))

console.log("All downloads completed.")
