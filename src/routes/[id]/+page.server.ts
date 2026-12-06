import { error } from '@sveltejs/kit'
import { mapIds, mapIndex, mapInfo, start, timeline } from '$lib/server/history'
import type { EntryGenerator, PageServerLoad } from './$types'

export const csr = false
// Every id up to the newest map, so ids with no known map get a placeholder page too.
// ponytail: ids past the newest map still 404 on the static host.
export const entries: EntryGenerator = () => Array.from({ length: Math.max(...mapIds()) }, (_, i) => ({ id: String(i + 1) }))

export const load: PageServerLoad = ({ params }) => {
	const id = Number(params.id)
	if (!Number.isInteger(id) || id < 1) error(404, 'Unknown map')
	const info = mapInfo(id)
	const map = info ?? {
		name: '???', img: '', listed: true, type: '', version: '?.?.?',
		author: 'Unknown creator', link: '', trailer: '', recommendedPlayers: '?+ players'
	}
	// ids have gaps, so step to the nearest id we have a page for
	const all = mapIndex()
	const near = (list: typeof all) => ({ prev: list.findLast((m) => m.id < id), next: list.find((m) => m.id > id) })
	const days = info ? timeline(id) : []
	// the map as recorded when tracking started; undefined if it wasn't listed then
	const first = days.at(-1)?.date === start ? days.pop()!.maps[0] : undefined
	return {
		start, id, map, known: !!info, first, days, all: near(all),
		cat: info ? near(all.filter((m) => m.type === map.type)) : undefined
	}
}
