import fs from "fs"

import logos from "./extract-holiday-logos.js"
import getLogoVarients from "./get-logo-varients.js"

const urls = []

const notAnArchive = (url) => ({ url, isArchive: false })

const defaultLogos = [
  "https://duckduckgo.com/assets/nduck.v104.normal.png",
  "https://duckduckgo.com/assets/logo_homepage.hdpi.v101.png",
  "https://duckduckgo.com/assets/logo_homepage.retina.v101.png",
  "https://duckduckgo.com/assets/logo_homepage.normal.v101.png",
  "https://duckduckgo.com/assets/logo_homepage.normal.v102.png",
  "https://duckduckgo.com/assets/logo_homepage.normal.v103.png",
  "https://duckduckgo.com/assets/logo_homepage.normal.v104.png",
  "https://duckduckgo.com/assets/logo_homepage.normal.v105.png",
  "https://duckduckgo.com/assets/logo_homepage.normal.v106.png",
  "https://duckduckgo.com/assets/logo_homepage.normal.v107.png",
  "https://duckduckgo.com/assets/logo_homepage.normal.v108.png",
  "https://duckduckgo.com/assets/logo_homepage.normal.v109.png",
]

defaultLogos.forEach((u) => {
  urls.push(...getLogoVarients(u).map(notAnArchive))
})

logos.forEach(({ forum_url, orignal_url }) => {
  if (forum_url) urls.push({ url: forum_url, isArchive: true })
  if (orignal_url) urls.push(...getLogoVarients(orignal_url).map(notAnArchive))
})

function stringify(object) {
  return JSON.stringify(object, null, 2) + "\n"
}

if (import.meta.main) {
  fs.writeFileSync("holiday-logos-downloadable.json", stringify(urls))
}

export default urls
