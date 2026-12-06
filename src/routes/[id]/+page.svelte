<script lang="ts">
    import { resolve } from '$app/paths';
    import Timeline from '$lib/Timeline.svelte';
    let { data } = $props();
</script>

<svelte:head>
    <title>{data.map.name} · Realms Library Browser</title>
    <meta name="description" content={`Update history of ${data.map.name} on Realms.`}>
</svelte:head>

<header class="flex flex-wrap justify-between gap-x-4 bg-orange-900 px-4 py-2 text-white">
    <a href={resolve('/')} class="hover:underline">← Realms Library Browser</a>
    <a href={resolve('/timeline')} class="hover:underline">All changes</a>
</header>

<div class="flex flex-col items-center gap-2 mt-10 px-4 text-white text-center">
    <img src={resolve('/img/[key].png', { key: data.map.img })} alt="" width="160" height="160" class="drop-shadow-lg w-24 h-24" />
    <h1 class="font-bold text-2xl md:text-4xl">{data.map.name}</h1>
    <span class="font-five text-darkgray text-xs">#{data.id}</span>
    {#if !data.map.listed}<span class="text-red">Currently delisted</span>{/if}
</div>

<Timeline days={data.days} start={data.start} single />
