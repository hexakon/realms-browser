import { mapIndex } from '$lib/server/history'
import type { PageServerLoad } from './$types'

export const csr = false
// every id from 1 to the newest map; type '' where no map is known
export const load: PageServerLoad = () => {
	const maps = Array.from({ length: mapIndex.at(-1)!.id }, () => ({ type: '', listed: true }))
	for (const m of mapIndex) maps[m.id - 1] = { type: m.type, listed: m.listed !== '0' }
	return { maps }
}
