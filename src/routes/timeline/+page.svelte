<script lang="ts">
    import { resolve } from '$app/paths';
    import Timeline from '$lib/Timeline.svelte';
    let { data } = $props();
</script>

<svelte:head>
    <title>Timeline · Realms Library Browser</title>
    <meta name="description" content="Every change to the maps on Realms, day by day.">
</svelte:head>

<header class="bg-orange-900 px-4 py-2 text-white">
    <a href={resolve('/')} class="hover:underline">← Realms Library Browser</a>
</header>

<h1 class="mt-10 font-bold text-white text-2xl md:text-5xl text-center">TIMELINE</h1>

<Timeline days={data.days} start={data.start} />
