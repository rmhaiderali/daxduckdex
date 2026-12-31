import { inspect } from "node:util"
import { connect } from "cloudflare:sockets"

import jwt from "jsonwebtoken"
import mustache from "mustache"
import { Client } from "tunnelfetch"
import { parse as htmlParse } from "node-html-parser"
import { parseCookie, stringifySetCookie } from "cookie"

import selectCharsAndSetCharsCache from "./utils/select-chars-and-set-chars-cache.js"
import insertUserAndDelCharsCache from "./utils/insert-user-and-del-chars-cache.js"
import insertCharsAndDelCharsCache from "./utils/insert-chars-and-del-chars-cache.js"

import selectKvSql from "./sql/select-kv.sql"

import archiveTemplate from "./templates/archive.mustache"

function removeAccents(str) {
  return str?.normalize?.("NFD").replace(/[\u0300-\u036f]/g, "")
}

class HttpError extends Error {
  constructor(message, status) {
    super(message)
    this.status = status
  }
}

const serverError = "Internal server error"

function errRes(message, options) {
  return Response.json({ error: message }, options)
}

async function getImageLinkFromCharacterName(characterName, proxy) {
  let client
  let html

  try {
    client = new Client({ connect, proxy })

    const response = await client.fetch(
      "https://duckduckgo.com/?q=" + encodeURIComponent(characterName),
    )

    if (!response.ok) {
      console.log("Response Status: " + response.status)
      return new HttpError("Failed to fetch DuckDuckGo Page", 502)
    }

    if (!response.headers.get("content-type")?.includes("text/html")) {
      console.log("URL did not return HTML content")
      return new HttpError("Failed to fetch DuckDuckGo Page", 502)
    }

    html = await response.text()
  } catch (error) {
    console.log("Fetch failed:", error)
    return new HttpError("Failed to fetch DuckDuckGo Page", 502)
  } finally {
    await client?.close().catch((e) => console.log("Close failed:", e))
  }

  const document = htmlParse(html)

  const headerLogo = document.querySelector(".header__logo")

  if (!headerLogo) {
    console.log("No header logo element found")
    return new HttpError("Failed to fetch DuckDuckGo Page", 502)
  }

  const logo = headerLogo.getAttribute("data-dynamic-logo") || null

  if (!logo) {
    console.log("No logo found")
    return new HttpError("No character found for: " + characterName, 404)
  }

  return "https://duckduckgo.com" + logo
}

export default {
  async fetch(request, env, ctx) {
    try {
      const url = new URL(request.url)

      if (
        url.hostname === "www.duckduckdex.com" ||
        url.hostname === "daxduckdex.rmha62.workers.dev"
      ) {
        url.protocol = "https:"
        url.hostname = "duckduckdex.com"
        url.port = ""
        return Response.redirect(url.toString(), 301)
      }

      const params = Object.fromEntries([...url.searchParams.entries()])

      const cookies = parseCookie(request.headers.get("cookie") || "")

      let user = null

      if (
        cookies.token &&
        ["/submit/character", "/auth/user"].includes(url.pathname)
      ) {
        try {
          const decoded = jwt.verify(cookies.token, env.JWT_SECRET, {
            algorithms: ["HS256"],
          })
          const userId = decoded.id

          const result = await env.DB.prepare(
            "SELECT id, name, provider FROM users WHERE id = ?",
          )
            .bind(userId)
            .first()

          if (result) user = result
        } catch (error) {
          return errRes("Error while authenticating")
        }
      }

      if (url.pathname === "/archive") {
        const result = await env.DB.prepare(selectKvSql)
          .bind("characters")
          .first()

        const charsFromCache = result?.value

        const { characters, count } = charsFromCache
          ? JSON.parse(charsFromCache)
          : await selectCharsAndSetCharsCache(env)

        characters.forEach((c) => {
          c.search =
            "https://duckduckgo.com/?q=" +
            encodeURIComponent(c.name).replaceAll("%20", "+")
        })

        characters.reverse()

        const diff = params?.diff !== undefined

        const html = mustache.render(archiveTemplate, {
          diff,
          count,
          characters,
        })

        const headers = new Headers()
        headers.set("Content-Type", "text/html")

        return new Response(html, { headers })
      }

      if (url.pathname === "/api/characters") {
        const result = await env.DB.prepare(selectKvSql)
          .bind("characters")
          .first()

        const charsFromCache = result?.value

        if (charsFromCache) {
          console.log("Serving cached characters")

          const headers = new Headers()
          headers.set("Content-Type", "application/json")

          return new Response(charsFromCache, { headers })
        }

        const characters = await selectCharsAndSetCharsCache(env)

        console.log("Serving fresh characters")

        return Response.json(characters)
      }

      if (url.pathname === "/submit/character") {
        if (!user) return errRes("Not authenticated", { status: 401 })

        const json = await request.json()

        console.log("JSON", inspect(json, { colors: false }))

        const characterName = removeAccents(
          json.characterName?.trim?.().replace(/\s+/g, " "),
        )

        if (!characterName)
          return errRes("Character name is required", { status: 400 })

        if (characterName.length > 50)
          return errRes("Character name too long", { status: 400 })

        const { found } = await env.DB.prepare(
          "SELECT EXISTS(SELECT 1 FROM characters WHERE name = ? COLLATE NOCASE) AS found",
        )
          .bind(characterName)
          .first()

        const characterExistsMsg = "Character already exists with name: "

        if (found)
          return errRes(characterExistsMsg + characterName, { status: 409 })

        const maxTries = 3
        let imageLink = null

        for (let i = 1; i <= maxTries; i++) {
          const attempt = i + "/" + maxTries

          console.log(attempt + " Finding logo for: " + characterName)

          const proxy = JSON.parse(env.PROXY_URLS || "[]")[i - 1]

          const result = await getImageLinkFromCharacterName(
            characterName,
            proxy,
          )

          const resultIsError = result instanceof HttpError

          if (!resultIsError) {
            imageLink = result
            break
          }

          const { message, status } = result

          if (i === maxTries || status === 404)
            return errRes(message, { status })
        }

        console.log("Character found: " + imageLink)

        const sameUrlCharacter = await env.DB.prepare(
          "SELECT name FROM characters WHERE url = ?",
        )
          .bind(imageLink)
          .first()

        if (sameUrlCharacter?.name)
          return errRes(characterExistsMsg + sameUrlCharacter.name, {
            status: 409,
          })

        const [date, time] = new Date().toISOString().split(/T|\./)

        await insertCharsAndDelCharsCache(env, [
          {
            id: null,
            name: characterName,
            url: imageLink,
            discoverer_id: user.id,
            discoverer_provider: user.provider,
            discovered_date: date,
            created_at: date + " " + time,
            tags: [],
          },
        ])

        return Response.json({ success: true })
      }

      if (url.pathname === "/auth/user") {
        if (!user) return errRes("Not authenticated")

        return Response.json({ success: true, user })
      }

      if (url.pathname === "/auth/discord") {
        const client_id = env.DISCORD_CLIENT_ID
        const redirect_uri = env.BASE_URL + "/auth/callback"
        const state = crypto.randomUUID()

        const authUrl = new URL("https://discord.com/oauth2/authorize")
        authUrl.searchParams.set("scope", "identify")
        authUrl.searchParams.set("response_type", "code")
        authUrl.searchParams.set("client_id", client_id)
        authUrl.searchParams.set("redirect_uri", redirect_uri)
        authUrl.searchParams.set("state", state)

        const setOauthStateCookie = stringifySetCookie({
          name: "oauth_state",
          value: state,
          path: "/",
          maxAge: 600,
          secure: true,
          httpOnly: true,
          sameSite: "Lax",
        })

        const headers = new Headers()
        headers.set("Location", authUrl.toString())
        headers.append("Set-Cookie", setOauthStateCookie)

        return new Response(null, { status: 302, headers })
      }

      if (url.pathname === "/auth/callback") {
        const { code, state, error } = params

        const clearOauthStateCookie = stringifySetCookie({
          name: "oauth_state",
          value: "",
          path: "/",
          maxAge: 0,
          secure: true,
          httpOnly: true,
          sameSite: "Lax",
        })

        if (error) {
          const headers = new Headers()
          headers.set("Location", "/#submit")
          headers.set("Set-Cookie", clearOauthStateCookie)
          return new Response(null, { status: 302, headers })
        }

        if (!code || !state)
          return errRes("Missing parameters", { status: 400 })

        if (state !== cookies.oauth_state)
          return errRes("Invalid state", { status: 400 })

        const client_id = env.DISCORD_CLIENT_ID
        const client_secret = env.DISCORD_CLIENT_SECRET
        const redirect_uri = env.BASE_URL + "/auth/callback"

        const tokenUrl = new URL("https://discord.com/api/oauth2/token")

        const body = new URLSearchParams()
        body.set("code", code)
        body.set("client_id", client_id)
        body.set("redirect_uri", redirect_uri)
        body.set("client_secret", client_secret)
        body.set("grant_type", "authorization_code")

        const tokenRes = await fetch(tokenUrl, {
          body,
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
        })

        if (!tokenRes.ok) return errRes(serverError, { status: 500 })

        const { access_token } = await tokenRes.json()

        if (!access_token) return errRes(serverError, { status: 500 })

        const userRes = await fetch("https://discord.com/api/users/@me", {
          headers: { Authorization: "Bearer " + access_token },
        })

        if (!userRes.ok) return errRes(serverError, { status: 500 })

        const { id, username } = await userRes.json()

        if (!id || !username) return errRes(serverError, { status: 500 })

        await insertUserAndDelCharsCache(env, {
          id,
          name: username,
          provider: "discord",
        })

        const token = jwt.sign({ id }, env.JWT_SECRET, {
          expiresIn: "1d",
          algorithm: "HS256",
        })

        const setTokenCookie = stringifySetCookie({
          path: "/",
          name: "token",
          value: token,
          secure: true,
          httpOnly: true,
          sameSite: "Strict",
          maxAge: 60 * 60 * 24,
        })

        const headers = new Headers()
        headers.set("Location", "/#submit")
        headers.append("Set-Cookie", setTokenCookie)
        headers.append("Set-Cookie", clearOauthStateCookie)

        return new Response(null, { status: 302, headers })
      }

      if (url.pathname === "/auth/logout") {
        const headers = new Headers()

        for (const name of Object.keys(cookies)) {
          const clearCookie = stringifySetCookie({
            name,
            value: "",
            path: "/",
            maxAge: 0,
            secure: true,
            httpOnly: true,
            sameSite: "Strict",
          })
          headers.append("Set-Cookie", clearCookie)
        }

        return new Response(null, { status: 200, headers })
      }

      return env.ASSETS.fetch(request)
    } catch (e) {
      console.error(e)
      return errRes(serverError, { status: 500 })
    }
  },
}
