import { start, timeline } from '$lib/server/history'
import type { PageServerLoad } from './$types'

export const csr = false // static list, no need to ship the data twice for hydration
export const load: PageServerLoad = () => ({ start, days: timeline() })
