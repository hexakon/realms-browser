import { image, imageKeys } from '$lib/server/history'
import type { EntryGenerator, RequestHandler } from './$types'

export const prerender = true
export const entries: EntryGenerator = () => imageKeys().map((key) => ({ key }))

export const GET: RequestHandler = ({ params }) =>
	new Response(Buffer.from(image(params.key), 'base64'), { headers: { 'content-type': 'image/png' } })
