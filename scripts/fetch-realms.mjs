// Fetches Realms template catalogs straight from Mojang.
// First run is interactive: prints a device code to log in with. After that the
// token cache in AUTH_CACHE refreshes itself.
import { mkdirSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import pkg from 'prismarine-auth'
import { openHistory, recordChanges, today } from './history.mjs'
const { Authflow, Titles } = pkg

const ROOT = fileURLToPath(new URL('..', import.meta.url))
const CACHE = process.env.AUTH_CACHE || `${ROOT}.auth-cache`
// Realms rejects outdated clients, so default to whatever the latest release is.
const VERSION =
	process.env.MC_VERSION ||
	(await (await fetch('https://piston-meta.mojang.com/mc/game/version_manifest_v2.json')).json()).latest.release

const CATEGORIES = {
	INSPIRATION: 'inspiration',
	ADVENTUREMAP: 'adventure',
	MINIGAME: 'minigame',
	NORMAL: 'worldtemp',
	EXPERIENCE: 'experience'
}

mkdirSync(CACHE, { recursive: true })

// Device-code login with the Switch title, same as mineflayer uses for Java.
// The Java launcher title (Titles.MinecraftJava) is refused Xbox title auth (403).
const flow = new Authflow('realms-browser', CACHE, {
	flow: 'live',
	authTitle: Titles.MinecraftNintendoSwitch,
	deviceType: 'Nintendo'
})
const { token, profile } = await flow.getMinecraftJavaToken({ fetchProfile: true })
if (!token || !profile?.id) throw new Error('auth returned no token/profile')

const cookie = `sid=token:${token}:${profile.id};user=${profile.name};version=${VERSION}`

// Fetch everything first, write only if all succeeded - no half-updated data.
const results = []
// ponytail: sequential, 5 requests once a day. Parallelise if it ever matters.
for (const [category, file] of Object.entries(CATEGORIES)) {
	const url = `https://pc.realms.minecraft.net/worlds/templates/${category}?page=0&pageSize=250`
	const res = await fetch(url, { headers: { Cookie: cookie } })
	if (!res.ok) throw new Error(`${category}: HTTP ${res.status} ${await res.text()}`)

	const body = await res.json()
	// Never overwrite good data with an empty catalog - a 200 with no templates
	// means something changed upstream, not that the category is empty.
	if (!Array.isArray(body.templates) || body.templates.length === 0) {
		throw new Error(`${category}: response had no templates`)
	}
	// ponytail: single page. Loop over pages once a category passes 250.
	if (body.total > body.templates.length) {
		console.warn(`${category}: only got ${body.templates.length} of ${body.total}, add paging`)
	}
	results.push([file, body])
}

for (const [file, body] of results) {
	writeFileSync(`${ROOT}src/lib/api/${file}.json`, JSON.stringify(body))
	console.log(`${file}.json: ${body.templates.length} templates`)
}

// Diffs against the db's own last state, so a failed run is caught up by the next one.
recordChanges(openHistory(), today(), results.flatMap(([, body]) => body.templates))
