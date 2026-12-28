const version4Logos = ["resetthenet"]

String.prototype.sliceBy = function sliceBy(sep, start, end) {
  return this.split(sep).slice(start, end).join(sep)
}

function getStructureVersion(logo = "") {
  const parts = logo.split("/")
  if (parts[3] === "assets" && parts[4] === "logos" && parts.length === 7) {
    const slug = parts[5]
    if (version4Logos.includes(slug)) return { slug, ver: 4 }
    else return { slug, ver: 3 }
  } else if (parts[3] === "assets" && parts.length === 5) {
    const filename = parts[4]
    if (filename.startsWith("logo_homepage"))
      return { slug: filename.sliceBy(".", 1, -1), ver: 2 }
    else if (filename.startsWith("nduck"))
      return { slug: filename.sliceBy(".", 2, -1), ver: 1 }
  }
  throw new Error("Unknown logo structure: " + JSON.stringify(logo))
}

function getLogoVarients(logo = "") {
  const { slug, ver } = getStructureVersion(logo)
  const assets = "https://duckduckgo.com/assets/"
  const logos = assets + "logos/"
  switch (ver) {
    case 1:
      return [
        assets + "nduck.v104." + slug + ".png",
        assets + "nduck.v105." + slug + ".png",
      ]
    case 2:
      const v = slug.split(".").pop()
      const hasV = Boolean(v.match(/^v\d{3}$/))

      const pngs = []

      if (!hasV || !["v106"].includes(v)) {
        pngs.push(assets + "logo_homepage." + slug + ".png")
        pngs.push(assets + "logo_homepage_mobile." + slug + ".png")
      }

      const svgs = []

      if (hasV && !["v101", "v102"].includes(v)) {
        svgs.push(assets + "logo_homepage." + slug + ".svg")
        svgs.push(assets + "logo_homepage_mobile." + slug + ".svg")
      }

      if (hasV && ["v108", "v109"].includes(v)) {
        svgs.push(assets + "logo_header." + v + ".svg")
        svgs.push(assets + "logo_header_mobile." + v + ".svg")
      }

      return pngs.concat(svgs)
    case 3:
      return [
        logos + slug + "/logo_homepage.hdpi.png",
        logos + slug + "/logo_homepage.normal.png",
        logos + slug + "/logo_homepage.retina.png",
        logos + slug + "/logo_homepage_mobile.hdpi.png",
        logos + slug + "/logo_homepage_mobile.normal.png",
        logos + slug + "/logo_homepage_mobile.retina.png",
      ]
    case 4:
      return [
        logos + slug + "/logo_homepage.alt.png",
        logos + slug + "/logo_homepage.alt.svg",
        logos + slug + "/logo_homepage.alt.retina.png",
        logos + slug + "/logo_homepage.normal.png",
        logos + slug + "/logo_homepage.normal.svg",
        logos + slug + "/logo_homepage.normal.retina.png",
        // mobile
        logos + slug + "/logo_homepage_mobile.alt.png",
        logos + slug + "/logo_homepage_mobile.alt.svg",
        logos + slug + "/logo_homepage_mobile.alt.retina.png",
        logos + slug + "/logo_homepage_mobile.normal.png",
        logos + slug + "/logo_homepage_mobile.normal.svg",
        logos + slug + "/logo_homepage_mobile.normal.retina.png",
        // small
        logos + slug + "/logo_homepage_small.alt.png",
        logos + slug + "/logo_homepage_small.alt.svg",
        logos + slug + "/logo_homepage_small.alt.retina.png",
        logos + slug + "/logo_homepage_small.normal.png",
        logos + slug + "/logo_homepage_small.normal.svg",
        logos + slug + "/logo_homepage_small.normal.retina.png",
      ]
  }
}

// console.log(
//   getLogoVarients(
//     // version 1
//     // "https://duckduckgo.com/assets/nduck.v104.minecraft.png",
//     // version 2
//     // "https://duckduckgo.com/assets/logo_homepage.valentines_day.v101.png",
//     // version 3
//     // "https://duckduckgo.com/assets/logos/matrix/logo_homepage.normal.png",
//     // version 4
//     // "https://duckduckgo.com/assets/logos/resetthenet/logo_homepage.normal.png",
//   ),
// )

export default getLogoVarients
