// Per-field change log of every map, for the /[id] timeline. Human-facing only.
// One row = one field of one map got a new value that day. The previous value is
// the field's prior row (LAG() over date). Field 'listed' is '1'/'0' for
// relisted/delisted; a map's first rows hold all its initial values.
import { DatabaseSync } from 'node:sqlite'
import { fileURLToPath } from 'node:url'

export const DB_PATH = fileURLToPath(new URL('../src/lib/history.db', import.meta.url))

export function openHistory() {
	const db = new DatabaseSync(DB_PATH)
	db.exec(`CREATE TABLE IF NOT EXISTS changes (
		date   TEXT    NOT NULL, -- YYYY-MM-DD, UTC
		map_id INTEGER NOT NULL,
		field  TEXT    NOT NULL,
		value  TEXT,
		PRIMARY KEY (map_id, date, field)
	)`)
	return db
}

// Diffs `maps` (all templates from every category) against the last recorded
// state and writes only what changed. Never call with an empty catalog: that
// would delist everything.
export function recordChanges(db, date, maps) {
	if (!maps.length) throw new Error('refusing to record an empty catalog')

	// ponytail: loads every field's full history (~25 MB, mostly images) per run. Fine once a day.
	const state = new Map()
	for (const { map_id, field, value } of db.prepare('SELECT map_id, field, value FROM changes ORDER BY date').iterate()) {
		if (!state.has(map_id)) state.set(map_id, {})
		state.get(map_id)[field] = value
	}

	const insert = db.prepare('INSERT OR REPLACE INTO changes VALUES (?, ?, ?, ?)')
	const put = (id, field, value) => insert.run(date, id, field, value)
	const seen = new Set()
	db.exec('BEGIN')
	for (const { id, ...fields } of maps) {
		seen.add(id)
		const last = state.get(id) ?? {}
		if (last.listed !== '1') put(id, 'listed', '1')
		for (const [field, value] of Object.entries(fields)) if (last[field] !== value) put(id, field, value)
	}
	for (const [id, last] of state) if (last.listed === '1' && !seen.has(id)) put(id, 'listed', '0')
	db.exec('COMMIT')
}

export const today = () => new Date().toISOString().slice(0, 10)
