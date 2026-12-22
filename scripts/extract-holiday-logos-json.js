import fs from "fs"
import { parse as htmlParse } from "node-html-parser"

process.chdir(import.meta.dirname)

const html = fs.readFileSync("holiday-logos.html", "utf8")

const doc = htmlParse(html)

// prettier-ignore
const dateCorrections = {
  "December 31, 2013 - January 1, 2014": "December 31, 2013 and January 1, 2014",
  "January 28-29, 2012":                 "January 28, 2012 and January 29, 2012",
}

const eventCorrections = {
  "International Women's Days": "International Women's Day",
}

const onlyWhiteBackgrounds = [
  "46th anniversary of 2001: A Space Odyssey",
  "In support of updating U.S. privacy laws",
  "Charles Schulz's 90th birthday",
]

function cleanDate(string) {
  return new Date(string.split(" and ")[0])
}

const logos = doc
  .querySelectorAll("tr")
  .slice(1)
  .map((tr) => {
    let date = tr.children[0].innerText
      .replaceAll("&nbsp;", " ")
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l !== "")
      .join(" and ")

    if (dateCorrections[date]) date = dateCorrections[date]

    let event = tr.children[1].innerText
      .replaceAll("&nbsp;", " ")
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(
        (l) => l !== "" && !l.match(/thanks to/i) && !l.match(/buy this/i),
      )
      .join("\n")
      .replace("' ", "'s ")

    if (eventCorrections[event]) event = eventCorrections[event]

    let archive_image_url = tr.children[2].children[0]
      .getAttribute("src")
      .trim()

    if (!archive_image_url.startsWith("https://web.archive.org"))
      archive_image_url = "https://web.archive.org" + archive_image_url

    const local_image_path =
      "logos_archives/" + (date + " " + event).replace(/[ ":]/g, "_") + ".png"

    const only_white_bg =
      onlyWhiteBackgrounds.includes(event) ||
      cleanDate(date) < new Date("2012-01-01")

    return {
      date,
      event,
      only_white_bg,
      local_image_path,
      archive_image_url,
    }
  })

logos.forEach((logo) => {
  if (isNaN(cleanDate(logo.date).getTime()))
    console.log("Bad date: " + logo.date)
})

logos.sort((a, b) => cleanDate(b.date) - cleanDate(a.date))

fs.writeFileSync("holiday-logos.json", JSON.stringify(logos, null, 2))
