import fs from "fs"
import pLimit from "p-limit"

const overwrite = false
const limit = pLimit(10)
const holidayLogosPath = process.argv[2]

// const source = "makdulac"
const source = "original_or_archived_forum"

if (!fs.existsSync(holidayLogosPath)) {
  console.error("[ARG1] File not found: " + holidayLogosPath)
  process.exit(1)
}

if (!fs.existsSync("logos_archives")) {
  fs.mkdirSync("logos_archives")
}

const holidayLogos = JSON.parse(fs.readFileSync(holidayLogosPath, "utf8"))

async function downloadLogo(logo) {
  const path = logo.local_image_path

  if (!overwrite && fs.existsSync(path)) {
    console.log("Already exists: " + path)
    return
  }

  const url = {
    makdulac: "https://makdulac.com/" + path,
    original_or_archived_forum:
      logo.orignal_image_url ||
      "https://web.archive.org/web/2/" + logo.forum_image_url,
  }[source]

  try {
    const res = await fetch(url, {
      headers: { "sec-fetch-site": "same-origin" },
    })

    if (!res.ok) {
      console.error("Failed to download: " + url)
      return
    }

    const bytes = await res.bytes()
    fs.writeFileSync(path, bytes)

    console.log("Downloaded: " + path)
  } catch (err) {
    console.error("Error downloading:", url, err.message)
  }
}

await Promise.all(holidayLogos.map((logo) => limit(() => downloadLogo(logo))))

console.log("All downloads completed.")
