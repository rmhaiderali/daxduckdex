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

async function downloadFile({ url, isArchive }) {
  const parsedURL = new URL(url)

  const filePath =
    "downloads/" +
    parsedURL.hostname +
    parsedURL.pathname +
    (parsedURL.pathname.match(/\.(png|svg)$/) ? "" : "#.png")

  const exist = fs.existsSync(filePath)

  if (!overwrite && exist) {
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
      console.error("HTTP " + res.status + " : " + url)
      return
    }

    const bytes = await res.bytes()
    fs.writeFileSync(filePath, bytes)

    console.log("Downloaded: " + filePath)
  } catch (err) {
    console.error("Error downloading:", url, err.message)
  }
}

await Promise.all(urls.map((url) => limit(() => downloadFile(url))))

console.log("All downloads completed.")
