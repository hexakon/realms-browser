// One-off: rebuilds history.db and gaps.json by replaying every data commit in git.
// gaps.json lists periods the committed catalogs were empty: [{from, to}], where
// `to` is the date data came back (null = still empty).
import { execFileSync } from 'node:child_process'
import { rmSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { DB_PATH, openHistory, recordChanges } from './history.mjs'

const git = (...args) => execFileSync('git', args, { encoding: 'utf8', maxBuffer: 1 << 30 })
const API = 'src/lib/api/'

rmSync(DB_PATH, { force: true })
const db = openHistory()
const gaps = []

for (const line of git('log', '--reverse', '--format=%h %ct', '--', API).trim().split('\n')) {
	const [commit, ts] = line.split(' ')
	const date = new Date(ts * 1000).toISOString().slice(0, 10)
	const files = git('ls-tree', '--name-only', commit, API).trim().split('\n').filter((f) => f.endsWith('.json'))
	const maps = files.flatMap((f) => JSON.parse(git('show', `${commit}:${f}`)).templates ?? [])
	const gap = gaps.at(-1)

	if (!maps.length) {
		if (!gap || gap.to) gaps.push({ from: date, to: null })
		continue
	}
	if (gap && !gap.to) gap.to = date
	recordChanges(db, date, maps)
	console.log(commit, date, maps.length, 'maps')
}

writeFileSync(fileURLToPath(new URL('../src/lib/gaps.json', import.meta.url)), JSON.stringify(gaps, null, '\t') + '\n')
console.log('gaps:', gaps)
