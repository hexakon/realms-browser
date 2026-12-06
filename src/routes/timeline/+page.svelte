<script lang="ts">
    import { resolve } from '$app/paths';
    import Timeline from '$lib/Timeline.svelte';
    let { data } = $props();
</script>

<svelte:head>
    <title>Realms Library Timeline</title>
    <meta name="description" content="See the full timeline of Realms maps availability and changes (since 22 July 2026)!">
</svelte:head>

<header class="flex md:justify-center bg-orange-900 text-white">
    <a href={resolve('/')} class="flex items-center hover:bg-orange-700 px-4 py-2 transition-colors">← CURRENT LIBRARY</a>
</header>

<h1 class="mt-10 font-bold text-white text-2xl md:text-5xl text-center">TIMELINE</h1>

<Timeline days={data.days} start={data.start} />
