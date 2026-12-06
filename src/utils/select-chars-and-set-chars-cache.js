import insertKvSql from "../sql/insert-kv.sql"
import selectCharactersSql from "../sql/select-characters.sql"

export default async function selectCharsAndSetCharsCache(env) {
  const { results: characters } =
    await env.DB.prepare(selectCharactersSql).all()

  for (const character of characters) {
    character.tags = JSON.parse(character.tags)
  }

  const count = characters.length

  const chars = { success: true, count, characters }

  await env.DB.prepare(insertKvSql)
    .bind("characters", JSON.stringify(chars))
    .run()

  return chars
}
