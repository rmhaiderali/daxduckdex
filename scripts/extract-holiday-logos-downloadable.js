import fs from "fs"

import logos from "./extract-holiday-logos.js"
import getLogoVarients from "./get-logo-varients.js"

const urls = []

const notAnArchive = (url) => ({ url, isArchive: false })

// https://duck.co/blog/logos-homepage
// https://duck.co/forum/thread/1621/ddg-doctor-who-anniversary-logo-for-november-23rd
// https://duck.co/forum/thread/4960/doodle-suggestion-63rd-anniversary-of-bjarne-str

const neverWentLive = [
  // Nikola Tesla's birthday
  "https://i.imgur.com/NUE3sPJ.gif",
  // 1 Million Searches
  "https://i.imgur.com/L1U1XkL.gif",
  // Ducky New Year
  "https://i.imgur.com/4Szv4Tf.png",
  // Mayan Long Count Calendar (December 21, 2012)
  "https://i.imgur.com/Yz1ovQD.png",
  // Hipster Dax the Duck
  "https://i.imgur.com/jRqblDy.png",
  // Hiroshi Yamauchi's passing
  "https://i.imgur.com/ISDMacw.png",
  // On Holiday
  "https://i.imgur.com/HYQP48H.png",
  // A. A. Milne's birthday
  "https://i.imgur.com/Sw5NVCE.png",
  // Doctor Who
  "https://i.imgur.com/tDk2tTy.png",
  // Bjarne Stroutrup's birthday
  "https://i.imgur.com/aebAhkW.png",
]

neverWentLive.forEach((u) => {
  urls.push(notAnArchive(u))
})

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
