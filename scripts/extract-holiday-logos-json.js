import fs from "fs"
import { parse as htmlParse } from "node-html-parser"

process.chdir(import.meta.dirname)

// https://duck.co/help/settings/holiday-logos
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

const onlyWhiteBackgrounds = ["November 28, 2012"]

const orignalImageUrls = [
  {
    date: "June 5, 2014",
    url: "https://duckduckgo.com/assets/logos/resetthenet/logo_homepage.normal.png",
  },
  {
    date: "April 28, 2014",
    url: "https://duckduckgo.com/assets/logos/pocoyo/logo_homepage.normal.png",
  },
  {
    date: "April 12, 2014",
    url: "https://duckduckgo.com/assets/logos/yuris_night/logo_homepage.normal.png",
  },
  {
    date: "April 2, 2014",
    url: "https://duckduckgo.com/assets/logos/2001/logo_homepage.normal.png",
  },
  {
    date: "March 31, 2014",
    url: "https://duckduckgo.com/assets/logos/matrix/logo_homepage.normal.png",
  },
  {
    date: "March 8, 2014",
    url: "https://duckduckgo.com/assets/logos/intl_womens_day/logo_homepage.normal.png",
  },
  {
    date: "February 14, 2014",
    url: "https://duckduckgo.com/assets/logos/valentines_2014/logo_homepage.normal.png",
  },
  {
    date: "January 19, 2014",
    url: "https://duckduckgo.com/assets/logos/edgar_allan_poe/logo_homepage.normal.png",
  },
  {
    date: "January 13, 2014",
    url: "https://duckduckgo.com/assets/logos/rubber_ducky_day/logo_homepage.normal.png",
  },
  {
    date: "January 6, 2014",
    url: "https://duckduckgo.com/assets/logos/sherlock_holmes/logo_homepage.normal.png",
  },
  {
    date: "December 31, 2013 and January 1, 2014",
    url: "https://duckduckgo.com/assets/logos/2014/logo_homepage.normal.png",
  },
  {
    date: "December 5, 2013",
    url: "https://duckduckgo.com/assets/logos/nelson_mandela/logo_homepage.normal.png",
  },
  {
    date: "November 23, 2013",
    url: "https://duckduckgo.com/assets/logos/dr_who/logo_homepage.normal.png",
  },
  {
    date: "November 7, 2013",
    url: "https://duckduckgo.com/assets/logos/marie_curie/logo_homepage.normal.png",
  },
  {
    date: "October 31, 2013",
    url: "https://duckduckgo.com/assets/logos/witch/logo_homepage.normal.png",
  },
  {
    date: "October 5, 2013",
    url: "https://duckduckgo.com/assets/logos/robert_goddard/logo_homepage.normal.png",
  },
  {
    date: "September 24, 2013",
    url: "https://duckduckgo.com/assets/logos/jim_henson/logo_homepage.normal.png",
  },
  {
    date: "September 20, 2013",
    url: "https://duckduckgo.com/assets/logos/hiroshi_yamauchi/logo_homepage.normal.png",
  },
  {
    date: "September 15, 2013",
    url: "https://duckduckgo.com/assets/logos/voyager/logo_homepage.normal.png",
  },
  {
    date: "August 25, 2013",
    url: "https://duckduckgo.com/assets/logos/sean_connery/logo_homepage.normal.png",
  },
  {
    date: "August 6, 2013",
    url: "https://duckduckgo.com/assets/logos/andy_warhol/logo_homepage.normal.png",
  },
  {
    date: "July 10, 2013",
    url: "https://duckduckgo.com/assets/logos/mel_blanc/logo_homepage.normal.png",
  },
  {
    date: "July 8, 2013",
    url: "https://duckduckgo.com/assets/logos/beck/logo_homepage.normal.png",
  },
  {
    date: "July 5, 2013",
    url: "https://duckduckgo.com/assets/logos/douglas_englebart/logo_homepage.normal.png",
  },
  {
    date: "June 25, 2013",
    url: "https://duckduckgo.com/assets/logos/george_orwell/logo_homepage.normal.png",
  },
  {
    date: "June 19, 2013 and selected days onwards",
    url: "https://duckduckgo.com/assets/logos/stopwatching.us/logo_homepage.normal.png",
  },
  {
    date: "June 5, 2013",
    url: "https://duckduckgo.com/assets/logos/adam_smith/logo_homepage.normal.png",
  },
  {
    date: "May 7, 2013",
    url: "https://duckduckgo.com/assets/logos/brahms/logo_homepage.normal.png",
  },
  {
    date: "April 25, 2013",
    url: "https://duckduckgo.com/assets/logos/dna/logo_homepage.normal.png",
  },
  {
    date: "April 14, 2013 and March 19, 2013",
    url: "https://duckduckgo.com/assets/logos/cispa/logo_homepage.normal.png",
  },
  {
    date: "March 14, 2013",
    url: "https://duckduckgo.com/assets/logos/pi/logo_homepage.normal.png",
  },
  {
    date: "February 25, 2013",
    url: "https://duckduckgo.com/assets/logos/caruso/logo_homepage.normal.png",
  },
  {
    date: "February 19, 2013",
    url: "https://duckduckgo.com/assets/logos/copernicus/logo_homepage.normal.png",
  },
  {
    date: "February 14, 2013",
    url: "https://duckduckgo.com/assets/logos/cupid/logo_homepage.normal.png",
  },
  {
    date: "January 4, 2013",
    url: "https://duckduckgo.com/assets/logos/newton/logo_homepage.normal.png",
  },
  {
    date: "January 1, 2013",
    url: "https://duckduckgo.com/assets/logos/2013/logo_homepage.normal.png",
  },
  {
    date: "December 27, 2012",
    url: "https://duckduckgo.com/assets/logos/louis_pasteur/logo_homepage.normal.png",
  },
  {
    date: "December 21, 2012",
    url: "https://duckduckgo.com/assets/logos/end_of_world/logo_homepage.normal.png",
  },
  {
    date: "December 18, 2012",
    url: "https://duckduckgo.com/assets/logos/perl25/logo_homepage.normal.png",
  },
  {
    date: "December 1, 2012",
    url: "https://duckduckgo.com/assets/logos/world_aids_day/logo_homepage.normal.png",
  },
  {
    date: "November 28, 2012",
    url: null,
  },
  {
    date: "November 26, 2012",
    url: "https://duckduckgo.com/assets/logos/snoopy/logo_homepage.normal.png",
  },
  {
    date: "October 31, 2012",
    url: "https://duckduckgo.com/assets/logos/halloween/logo_homepage.normal.png",
  },
  {
    date: "October 27, 2012",
    url: "https://duckduckgo.com/assets/logos/paganini/logo_homepage.normal.png",
  },
  {
    date: "September 25, 2012",
    url: "https://duckduckgo.com/assets/logos/pirate/logo_homepage.normal.png",
  },
  {
    date: "August 26, 2012",
    url: "https://duckduckgo.com/assets/logos/neil_armstrong/logo_homepage.normal.png",
  },
  {
    date: "August 3, 2012",
    url: "https://duckduckgo.com/assets/logo_homepage.watermelon.png",
  },
  {
    date: "July 26, 2012",
    url: "https://duckduckgo.com/assets/logo_homepage.pink_panther.png",
  },
  {
    date: "July 20, 2012",
    url: "https://duckduckgo.com/assets/logo_homepage.mendel.png",
  },
  {
    date: "July 10, 2012",
    url: null,
  },
  {
    date: "June 23, 2012",
    url: "https://duckduckgo.com/assets/logo_homepage.alan_turing.png",
  },
  {
    date: "June 7, 2012",
    url: "https://duckduckgo.com/assets/logo_homepage.ray_bradbury.png",
  },
  {
    date: "May 27, 2012",
    url: "https://duckduckgo.com/assets/logo_homepage.ibn_khaldun.png",
  },
  {
    date: "May 20, 2012",
    url: "https://duckduckgo.com/assets/logo_homepage.passy.png",
  },
  {
    date: "May 18, 2012",
    url: "https://duckduckgo.com/assets/logo_homepage.bertrand_russell.png",
  },
  {
    date: "May 17, 2012",
    url: "https://duckduckgo.com/assets/logo_homepage.1337.png",
  },
  {
    date: "May 5, 2012",
    url: null,
  },
  {
    date: "May 4, 2012",
    url: "https://duckduckgo.com/assets/logo_homepage.MCA.png",
  },
  {
    date: "May 3, 2012",
    url: null,
  },
  {
    date: "April 15, 2012",
    url: "https://duckduckgo.com/assets/logo_homepage.davinci.v101.png",
  },
  {
    date: "April 12, 2012",
    url: null,
  },
  {
    date: "March 31, 2012",
    url: "https://duckduckgo.com/assets/logo_homepage.haydn.v101.png",
  },
  {
    date: "March 11, 2012",
    url: "https://duckduckgo.com/assets/logo_homepage.moebius.v101.png",
  },
  {
    date: "March 7, 2012",
    url: "https://duckduckgo.com/assets/logo_homepage.herschel.v101.png",
  },
  {
    date: "February 29, 2012",
    url: "https://duckduckgo.com/assets/logo_homepage.birthday_chocolate_cake.v101.png",
  },
  {
    date: "February 26, 2012",
    url: "https://duckduckgo.com/assets/logo_homepage.johnny_cash.v101.png",
  },
  {
    date: "February 14, 2012",
    url: "https://duckduckgo.com/assets/logo_homepage.valentines_day.v101.png",
  },
  {
    date: "February 4, 2012",
    url: "https://duckduckgo.com/assets/logo_homepage.lindbergh.v101.png",
  },
  {
    date: "January 28, 2012 and January 29, 2012",
    url: "https://duckduckgo.com/assets/logo_homepage.data_privacy_day_zorro.v101.png",
  },
  {
    date: "January 23, 2012",
    url: "https://duckduckgo.com/assets/logo_homepage.manet.v101.png",
  },
  {
    date: "January 18, 2012",
    url: "https://duckduckgo.com/assets/logo_homepage.stop_sopa_pipa.v101.png",
  },
  {
    date: "January 15, 2012",
    url: "https://duckduckgo.com/assets/logo_homepage.moliere.v101.png",
  },
  {
    date: "December 31, 2011",
    url: "https://duckduckgo.com/assets/nduck.v104.new_year.png",
  },
  {
    date: "December 10, 2011",
    url: "https://duckduckgo.com/assets/nduck.v104.human_rights_day.png",
  },
  {
    date: "November 18, 2011",
    url: "https://duckduckgo.com/assets/nduck.v104.minecraft.png",
  },
  {
    date: "November 16, 2011",
    url: "https://duckduckgo.com/assets/nduck.v104.stop_censorship.png",
  },
  {
    date: "October 31, 2011",
    url: "https://duckduckgo.com/assets/nduck.v104.frankenstein.png",
  },
  {
    date: "October 25, 2011",
    url: "https://duckduckgo.com/assets/nduck.v104.pablo_picasso.png",
  },
  {
    date: "October 24, 2011",
    url: "https://duckduckgo.com/assets/nduck.v104.john_mccarthy.png",
  },
  {
    date: "October 22, 2011",
    url: "https://duckduckgo.com/assets/nduck.v104.franz_liszt.png",
  },
  {
    date: "October 5, 2011",
    url: "https://duckduckgo.com/assets/nduck.v104.steve_jobs.png",
  },
  {
    date: "October 3, 2011",
    url: "https://duckduckgo.com/assets/nduck.v104.germany.png",
  },
  {
    date: "October 2, 2011",
    url: "https://duckduckgo.com/assets/nduck.v104.non-violence.png",
  },
  {
    date: "July 24, 2011",
    url: null,
  },
  {
    date: "July 14, 2011",
    url: null,
  },
  {
    date: "July 10, 2011",
    url: null,
  },
  {
    date: "July 4, 2011",
    url: null,
  },
  {
    date: "June 21, 2011",
    url: null,
  },
  {
    date: "June 19, 2011",
    url: null,
  },
  {
    date: "June 18, 2011",
    url: null,
  },
  {
    date: "June 15, 2011",
    url: null,
  },
  {
    date: "April 12, 2011",
    url: null,
  },
  {
    date: "March 17, 2011",
    url: null,
  },
  {
    date: "March 12, 2011",
    url: null,
  },
  {
    date: "March 8, 2011",
    url: null,
  },
  {
    date: "February 28, 2011",
    url: null,
  },
  {
    date: "February 14, 2011",
    url: null,
  },
  {
    date: "October 31, 2010",
    url: null,
  },
  {
    date: "September 30, 2010",
    url: null,
  },
]

const orignalImageUrlsNotOnForum = [
  {
    date: "January 18, 2014",
    event: "A. A. Milne's 132nd birthday",
    url: "https://duckduckgo.com/assets/logos/a_a_milne/logo_homepage.normal.png",
  },
  {
    date: "August 13, 2013",
    event: "Alfred Hitchcock's 114th birthday",
    url: "https://duckduckgo.com/assets/logos/alfred_hitchcock/logo_homepage.normal.png",
  },
  {
    date: "December 3, 2012",
    event: "Stop The ITU Internet Coup",
    url: "https://duckduckgo.com/assets/logos/itu/logo_homepage.normal.png",
  },
  {
    date: "February 8, 2014",
    event: "Jules Verne's 186th birthday",
    url: "https://duckduckgo.com/assets/logos/jules_verne/logo_homepage.normal.png",
  },
  {
    date: "August 4, 2013",
    event: "Louis Armstrong's 112th birthday",
    url: "https://duckduckgo.com/assets/logos/louis_armstrong/logo_homepage.normal.png",
  },
  {
    date: "October 30, 2013",
    event: "398th anniversary of Cervantes's dedication of Don Quixote Part II",
    url: "https://duckduckgo.com/assets/logos/miguel_de_cervantes/logo_homepage.normal.png",
  },
  {
    date: "December 29, 2011",
    event: "Winter Festive",
    url: "https://duckduckgo.com/assets/nduck.v104.winter.png",
  },
].map((l) => {
  const url = l.url
  delete l.url
  l.forum_image_url = null
  l.orignal_image_url = url
  return l
})

function cleanFileName(string) {
  return string.replace(/[ ":]/g, "_")
}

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

    const forum_image_url = tr.children[2].children[0]
      .getAttribute("src")
      .trim()
      .replace(/(https?:\/\/web\.archive\.org)?\/web\/.*?\//i, "")

    const orignal_image_url = orignalImageUrls.find((l) => l.date === date).url

    return { date, event, forum_image_url, orignal_image_url }
  })
  .concat(orignalImageUrlsNotOnForum)

logos.forEach((l) => {
  l.local_image_path =
    "logos_archives/" + cleanFileName(l.date + " " + l.event) + ".png"

  l.only_white_bg =
    onlyWhiteBackgrounds.includes(l.date) ||
    cleanDate(l.date) < new Date("2012-01-01")

  if (isNaN(cleanDate(l.date).getTime())) console.log("Bad date: " + l.date)
})

logos.sort((a, b) => cleanDate(b.date) - cleanDate(a.date))

fs.writeFileSync("holiday-logos.json", JSON.stringify(logos, null, 2))
