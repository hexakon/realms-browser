import { error } from '@sveltejs/kit'
import { mapIds, mapInfo, start, timeline } from '$lib/server/history'
import type { EntryGenerator, PageServerLoad } from './$types'

export const csr = false
// Every map ever seen, delisted ones included.
export const entries: EntryGenerator = () => mapIds().map((id) => ({ id: String(id) }))

export const load: PageServerLoad = ({ params }) => {
	const id = Number(params.id)
	const map = mapInfo(id)
	if (!map) error(404, 'Unknown map')
	return { start, id, map, days: timeline(id) }
}
