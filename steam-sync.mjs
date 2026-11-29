import { writeFile } from "node:fs/promises";

const STEAM_ID = "76561199098413432";
const API_ENDPOINT = "https://api.steampowered.com/IPlayerService/GetOwnedGames/v1/";
const colors = ["violet", "pink", "mint", "blue", "gold"];

export function createSnapshot(payload, now = new Date()) {
  const library = payload?.response;
  const count = library?.game_count;
  const records = library?.games ?? (count === 0 ? [] : null);
  if (!Number.isSafeInteger(count) || !Array.isArray(records) || records.length !== count) {
    throw new Error("Steam did not return a complete library. Check profile and game details visibility.");
  }

  const games = [];
  for (const game of records) {
    const { appid, name, playtime_forever: minutes, rtime_last_played: playedAt } = game ?? {};
    if (!Number.isSafeInteger(appid) || appid <= 0 || !Number.isSafeInteger(minutes) || minutes < 0) {
      throw new Error("Steam returned an invalid game record.");
    }
    if (minutes === 0) continue;

    const title = (typeof name === "string" && name.trim()) || `Steam App ${appid}`;
    const entry = { title, platform: "Steam", minutes, color: colors[appid % colors.length] };
    if (Number.isSafeInteger(playedAt) && playedAt > 0 && playedAt <= 0xffffffff) {
      entry.lastPlayed = new Date(playedAt * 1000).toISOString();
    }
    games.push(entry);
  }

  return { source: "steam", syncedAt: now.toISOString(), games };
}

export async function fetchLibrary(key, request = fetch) {
  const url = new URL(API_ENDPOINT);
  url.searchParams.set("key", key);
  url.searchParams.set("steamid", STEAM_ID);
  url.searchParams.set("include_appinfo", "1");
  url.searchParams.set("include_played_free_games", "1");

  let response;
  try {
    response = await request(url, { redirect: "error", signal: AbortSignal.timeout(15000) });
  } catch {
    throw new Error("Steam could not be reached. Try the workflow again later.");
  }
  if (!response.ok) {
    throw new Error(`Steam returned HTTP ${response.status}. Check the Web API key if access was denied.`);
  }
  try {
    return await response.json();
  } catch {
    throw new Error("Steam did not return valid JSON.");
  }
}

if (import.meta.main) {
  try {
    const key = process.env.STEAM_WEB_API_KEY?.trim();
    const output = process.argv[2];
    if (!key || !output) throw new Error("A Steam Web API key and a snapshot output path are required.");
    const snapshot = createSnapshot(await fetchLibrary(key));
    await writeFile(output, `${JSON.stringify(snapshot, null, 2)}\n`, "utf8");
    console.log(`Prepared playtime for ${snapshot.games.length} Steam games.`);
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
