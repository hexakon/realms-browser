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
    const UNKNOWN_IMG = "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'><rect width='16' height='16' fill='%23444'/><text x='8' y='12.5' font-size='11' text-anchor='middle' fill='%23aaa'>?</text></svg>";
</script>

<svelte:head>
    <title>{data.map.name} | Realms Library Browser</title>
    <meta name="description" content={`Update history of ${data.map.name} on Realms.`}>
</svelte:head>

<header class="flex flex-wrap md:justify-center bg-orange-900 text-white">
    <a href={resolve('/')} class="flex items-center hover:bg-orange-700 px-4 py-2 transition-colors">← CURRENT LIBRARY</a>
    <a href={resolve('/timeline')} class="flex items-center hover:bg-orange-700 px-4 py-2 transition-colors">↑ TIMELINE</a>
</header>

<h1 class="sr-only">{data.map.name}</h1>
{#snippet arrow(m: { id: number; name: string } | undefined, label: string, next: boolean, empty = `no ${next ? 'next' : 'previous'} map`)}
    {#if m}
        <a href={resolve('/[id]', { id: String(m.id) })} class="flex flex-col bg-stone-600 hover:bg-stone-500 px-3 py-2 min-w-0 text-white transition-colors" class:items-end={next} class:text-right={next}>
            <span class="text-gray text-xs">{label}</span>
            <span class="text-yellow">{next ? '' : '← '}<span class="font-five text-xs">#{m.id}</span>{next ? ' →' : ''}</span>
            <span class="w-full text-sm truncate">{m.name}</span>
        </a>
    {:else}
        <span class="flex justify-center items-center bg-stone-800 px-3 py-2 text-darkgray text-sm">{empty}</span>
    {/if}
{/snippet}

<div class="gap-2 md:gap-4 grid grid-cols-2 md:grid-cols-[1fr_minmax(0,28rem)_1fr] mx-auto mt-10 px-2 max-w-5xl">
    <div class="content-center gap-2 grid auto-rows-fr min-w-0">
        {@render arrow(data.all.prev, 'all categories', false)}
        {@render arrow(data.cat?.prev, category, false, data.cat ? undefined : 'unknown category')}
    </div>
    <div class="order-first md:order-0 col-span-2 md:col-span-1">
        <Map {...data.map} id={data.id} src={data.map.img ? resolve('/img/[key].png', { key: data.map.img }) : UNKNOWN_IMG} show_id categorize={false} />
    </div>
    <div class="content-center gap-2 grid auto-rows-fr min-w-0">
        {@render arrow(data.all.next, 'all categories', true)}
        {@render arrow(data.cat?.next, category, true, data.cat ? undefined : 'unknown category')}
    </div>
</div>
{#if !data.map.listed}<p class="mt-2 text-red text-center">Currently delisted</p>{/if}

{#if data.known}<Timeline days={data.days} start={data.start} single first={data.first} startNote={
    data.id >= FIRST_ID_AFTER_LAUNCH ? null
    : data.first ? 'This map was already published before this site started tracking history. On this date, the map was listed and had the following data:'
    : 'This map was already published and delisted at some point before this site started tracking history.'
} />
{:else}
<Timeline days={data.days} start={data.start} single first={data.first} startNote="This map was already published and delisted before this site started tracking history. Info will be archived here if it ever gets relisted." />
{/if}
