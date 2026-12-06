<script lang="ts">
    import { resolve } from '$app/paths';
    import Timeline, { FIRST_ID_AFTER_LAUNCH } from '$lib/Timeline.svelte';
    import Map from '$lib/Map.svelte';
    let { data } = $props();
    const CATEGORIES: Record<string, string> = {
        MINIGAME: 'minigames',
        ADVENTUREMAP: 'adventures',
        EXPERIENCE: 'experiences',
        WORLD_TEMPLATE: 'world templates',
        INSPIRATION: 'inspiration'
    };
    const category = $derived(CATEGORIES[data.map.type] ?? data.map.type);
</script>

<svelte:head>
    <title>{data.map.name} · Realms Library Browser</title>
    <meta name="description" content={`Update history of ${data.map.name} on Realms.`}>
</svelte:head>

<header class="flex flex-wrap justify-between gap-x-4 bg-orange-900 px-4 py-2 text-white">
    <a href={resolve('/')} class="hover:underline">← Realms Library Browser</a>
    <a href={resolve('/timeline')} class="hover:underline">All changes</a>
</header>

<h1 class="sr-only">{data.map.name}</h1>
{#snippet arrow(m: { id: number; name: string } | undefined, label: string, next: boolean)}
    {#if m}
        <a href={resolve('/[id]', { id: String(m.id) })} class="flex flex-col bg-stone-600 hover:bg-stone-500 px-3 py-2 min-w-0 text-white transition-colors" class:items-end={next} class:text-right={next}>
            <span class="text-gray text-xs">{label}</span>
            <span class="text-yellow">{next ? '' : '← '}<span class="font-five text-xs">#{m.id}</span>{next ? ' →' : ''}</span>
            <span class="w-full text-sm truncate">{m.name}</span>
        </a>
    {:else}
        <span class="flex justify-center items-center bg-stone-800 px-3 py-2 text-darkgray text-sm">no {next ? 'next' : 'previous'} map</span>
    {/if}
{/snippet}

<div class="gap-2 md:gap-4 grid grid-cols-2 md:grid-cols-[1fr_minmax(0,28rem)_1fr] mx-auto mt-10 px-2 max-w-5xl">
    <div class="flex flex-col justify-center gap-2 min-w-0">
        {@render arrow(data.all.prev, 'all categories', false)}
        {@render arrow(data.cat.prev, category, false)}
    </div>
    <div class="order-first md:order-none col-span-2 md:col-span-1">
        <Map {...data.map} id={data.id} src={resolve('/img/[key].png', { key: data.map.img })} show_id categorize={false} />
    </div>
    <div class="flex flex-col justify-center gap-2 min-w-0">
        {@render arrow(data.all.next, 'all categories', true)}
        {@render arrow(data.cat.next, category, true)}
    </div>
</div>
{#if !data.map.listed}<p class="mt-2 text-red text-center">Currently delisted</p>{/if}

<Timeline days={data.days} start={data.start} single first={data.first} startNote={
    data.id >= FIRST_ID_AFTER_LAUNCH ? null
    : data.first ? 'This map was first published before the site started tracking map history on this day. At the time, the map had these info:'
    : 'This map was first published and delisted at some point before the site started tracking map history on this day.'
} />
