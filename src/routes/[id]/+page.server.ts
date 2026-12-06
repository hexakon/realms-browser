import { error } from '@sveltejs/kit'
import { mapIds, mapIndex, mapInfo, start, timeline } from '$lib/server/history'
import type { EntryGenerator, PageServerLoad } from './$types'

export const csr = false
// Every map ever seen, delisted ones included.
export const entries: EntryGenerator = () => mapIds().map((id) => ({ id: String(id) }))

export const load: PageServerLoad = ({ params }) => {
	const id = Number(params.id)
	const map = mapInfo(id)
	if (!map) error(404, 'Unknown map')
	// ids have gaps, so step to the nearest id we have a page for
	const all = mapIndex()
	const cat = all.filter((m) => m.type === map.type)
	const near = (list: typeof all) => {
		const i = list.findIndex((m) => m.id === id)
		return { prev: list[i - 1], next: list[i + 1] }
	}
	const days = timeline(id)
	// the map as recorded when tracking started; undefined if it wasn't listed then
	const first = days.at(-1)?.date === start ? days.pop()!.maps[0] : undefined
	return { start, id, map, first, days, all: near(all), cat: near(cat) }
}
