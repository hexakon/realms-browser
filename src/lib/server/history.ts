// Build-time reader for history.db (written by scripts/history.mjs).
import { DatabaseSync } from 'node:sqlite'
import gaps from '$lib/gaps.json'

const db = new DatabaseSync('src/lib/history.db', { readOnly: true })

type Row = { date: string; map_id: number; field: string; old: string | null; new: string | null }
// Image values are swapped for keys into /img/[key].png so pages don't embed 55 KB of base64 each.
export type Change = { field: string; old: string | null; new: string | null }
export type Entry = { id: number; name: string; img: string; changes: Change[] }
// since: set when the day ends a no-data gap, so the changes happened somewhere in [since, date].
export type Day = { date: string; since?: string; maps: Entry[] }

// The first recorded date is a baseline snapshot, not real changes.
export const start = (db.prepare('SELECT MIN(date) AS d FROM changes').get() as { d: string }).d

export const mapIds = () => (db.prepare('SELECT DISTINCT map_id FROM changes').all() as { map_id: number }[]).map((r) => r.map_id)

export const imageKeys = () =>
	(db.prepare("SELECT map_id || '-' || date AS k FROM changes WHERE field = 'image'").all() as { k: string }[]).map((r) => r.k)

export const image = (key: string) => {
	const [, id, date] = key.match(/^(\d+)-(.+)$/) ?? []
	return (db.prepare("SELECT value FROM changes WHERE field = 'image' AND map_id = ? AND date = ?").get(id, date) as { value: string }).value
}

// Latest value of every field of one map (kept through delistings), or undefined if never seen.
// image is a key into /img/[key].png.
export function mapInfo(id: number) {
	const rows = db
		.prepare("SELECT date, field, CASE WHEN field = 'image' THEN NULL ELSE value END AS value FROM changes WHERE map_id = ? ORDER BY date")
		.all(id) as { date: string; field: string; value: string | null }[]
	if (!rows.length) return
	const f: Record<string, string> = {}
	for (const r of rows) f[r.field] = r.field === 'image' ? `${id}-${r.date}` : (r.value ?? '')
	return {
		name: f.name ?? '', img: f.image ?? '', listed: f.listed === '1', type: f.type ?? '', version: f.version ?? '',
		author: f.author ?? '', link: f.link ?? '', trailer: f.trailer ?? '', recommendedPlayers: f.recommendedPlayers ?? ''
	}
}

// Latest name and type of every map, sorted by id. Built once per build, shared by all /[id] pages.
let index: { id: number; name: string; type: string }[] | undefined
export function mapIndex() {
	if (index) return index
	const byId = new Map<number, { id: number; name: string; type: string }>()
	for (const r of db.prepare("SELECT map_id, field, value FROM changes WHERE field IN ('name', 'type') ORDER BY date").all() as { map_id: number; field: 'name' | 'type'; value: string }[]) {
		const m = byId.get(r.map_id) ?? { id: r.map_id, name: '', type: '' }
		m[r.field] = r.value
		byId.set(r.map_id, m)
	}
	return (index = [...byId.values()].sort((a, b) => a.id - b.id))
}

// Days newest first; each day groups its changes per map.
// For one map, the start snapshot is included as the last day.
export function timeline(mapId?: number): Day[] {
	const rows = db
		.prepare(
			`SELECT date, map_id, field, value AS new,
				CASE WHEN field = 'image' THEN NULL ELSE LAG(value) OVER (PARTITION BY map_id, field ORDER BY date) END AS old
			FROM changes ${mapId === undefined ? '' : 'WHERE map_id = ?'}
			ORDER BY date, map_id, field != 'listed', field`
		)
		.all(...(mapId === undefined ? [] : [mapId])) as Row[]

	const state = new Map<number, { name: string; img: string }>()
	const days: Day[] = []
	for (const r of rows) {
		const s = state.get(r.map_id) ?? { name: '', img: '' }
		state.set(r.map_id, s)
		const change: Change = { field: r.field, old: r.old, new: r.new }
		if (r.field === 'image') {
			change.old = s.img || null
			change.new = s.img = `${r.map_id}-${r.date}`
		}
		if (r.field === 'name') s.name = r.new ?? ''
		if (r.date === start && mapId === undefined) continue

		if (days.at(-1)?.date !== r.date) days.push({ date: r.date, since: gaps.find((g) => g.to === r.date)?.from, maps: [] })
		const day = days.at(-1)!
		if (day.maps.at(-1)?.id !== r.map_id) day.maps.push({ id: r.map_id, name: '', img: '', changes: [] })
		const entry = day.maps.at(-1)!
		Object.assign(entry, s) // ends up as the map's state at the end of that day

		// A newly added map's empty fields and icon (shown in the header) aren't news.
		const added = change.old === null && r.field !== 'listed'
		if (!(added && (!r.new || r.field === 'image'))) entry.changes.push(change)
	}
	return days.reverse()
}
