<script lang="ts">
	import type { Pathname } from '$app/types';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { locales, localizeHref } from '$lib/paraglide/runtime';
	import '$lib/app.css';
	import favicon from '$lib/assets/favicon.png';

	let { children } = $props();
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

{#if page.route.id !== '/'}
	<header class="top-0 left-0 z-2 sticky flex md:justify-center overflow-x-scroll whitespace-nowrap bg-orange-900 text-white">
		<a href={resolve('/')} class="flex items-center hover:bg-orange-700 px-4 py-2 transition-colors">← CURRENT LIBRARY</a>
		{#each ['/timeline', '/mapdex'] as const as path}
			<a href={resolve(path)} class="flex items-center hover:bg-orange-700 px-4 py-2 transition-colors" class:bg-orange-600={page.route.id === path}>{path.slice(1).toUpperCase()}</a>
		{/each}
	</header>
{/if}

{@render children()}

<!-- <div style="display:none">
	{#each locales as locale (locale)}
		<a
			href={resolve(localizeHref(page.url.pathname, { locale }) as Pathname)}
		>{locale}</a>
	{/each}
</div> -->
