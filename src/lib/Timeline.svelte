<script lang="ts" module>
    // Maps below this id were released before tracking began, so a first sighting
    // after launch is a relisting. Not derivable from the db: 1076-1078 first
    // showed up on 07-31.
    export const FIRST_ID_AFTER_LAUNCH = 1079;
</script>

<script lang="ts">
    import { resolve } from '$app/paths';
    import type { Day, Entry } from '$lib/server/history';

    // single: all entries are the same map, so skip the per-entry map header
    // startNote: replaces the "started tracking" text; null hides that entry entirely
    // first: the map as recorded at start, shown under startNote
    let { days, start, single = false, startNote, first }: { days: Day[]; start: string; single?: boolean; startNote?: string | null; first?: Entry } = $props();

    const LABELS: Record<string, string> = { recommendedPlayers: 'players', image: 'icon' };
    const TYPES: Record<string, string> = {
        MINIGAME: 'minigame',
        ADVENTUREMAP: 'adventure',
        EXPERIENCE: 'experience',
        WORLD_TEMPLATE: 'world template',
        INSPIRATION: 'inspiration'
    };
    const img = (key: string) => resolve('/img/[key].png', { key });
    const mapHref = (id: number) => resolve('/[id]', { id: String(id) });
    // ponytail: one bucket per map; a listed change wins over field edits in the same day
    const kind = (m: Day['maps'][number]) => {
        const l = m.changes.find((c) => c.field === 'listed');
        if (!l) return 'changed';
        if (l.old === null && m.id >= FIRST_ID_AFTER_LAUNCH) return 'added';
        return l.new === '1' ? 'relisted' : 'delisted';
    };
    const COUNTS = [
        ['added', 'text-aqua'],
        ['relisted', 'text-green'],
        ['delisted', 'text-red'],
        ['changed', 'text-yellow']
    ] as const;
    const counts = (day: Day) => COUNTS.map(([k, color]) => [k, color, day.maps.filter((m) => kind(m) === k).length] as const).filter(([, , n]) => n);
    const show = (field: string, v: string | null) => (field === 'type' ? (TYPES[v ?? ''] ?? v) : v) || '(none)';
</script>

{#snippet entry(m: Entry)}
    <div class="flex gap-4 bg-stone-900 p-3">
        {#if !single}
            <a href={mapHref(m.id)} class="shrink-0">
                <img src={img(m.img)} alt="" width="160" height="160" loading="lazy" class="w-16 h-16" />
            </a>
        {/if}
        <div class="min-w-0 wrap-break-word">
            {#if !single}
                <a href={mapHref(m.id)} class="hover:underline">{m.name}</a>
                <span class="font-five text-darkgray text-xs">#{m.id}</span>
            {/if}
            <ul class="text-sm">
                {#each m.changes as c (c.field)}
                    <li>
                        {#if c.field === 'listed'}
                            <span class={c.old === null && m.id >= FIRST_ID_AFTER_LAUNCH ? 'text-aqua' : c.new === '1' ? 'text-green' : 'text-red'}>
                                {c.old === null && m.id >= FIRST_ID_AFTER_LAUNCH ? 'Added to Realms' : c.new === '1' ? 'Relisted' : 'Delisted'}
                            </span>
                            {#if c.old === null && m.id < FIRST_ID_AFTER_LAUNCH}
                                <span class="text-gray">(first appearance since site launch)</span>
                            {/if}
                        {:else if c.field === 'image'}
                            <span class="text-gray">icon:</span>
                            <span class="inline-flex items-center gap-2 align-middle">
                                {#if c.old}
                                    <img src={img(c.old)} alt="old icon" width="160" height="160" loading="lazy" class="opacity-60 w-12 h-12" />
                                    →
                                {/if}
                                <img src={img(c.new ?? '')} alt="new icon" width="160" height="160" loading="lazy" class="w-12 h-12" />
                            </span>
                        {:else}
                            <span class="text-gray">{LABELS[c.field] ?? c.field}:</span>
                            {#if c.old !== null}
                                <span class="text-darkgray line-through">{show(c.field, c.old)}</span> →
                            {/if}
                            <span>{show(c.field, c.new)}</span>
                        {/if}
                    </li>
                {/each}
            </ul>
        </div>
    </div>
{/snippet}

{#snippet dot()}
    <!-- before: stub joins the line above, which the last li's transparent border doesn't reach -->
    <span class="top-1 -left-[7px] before:bottom-full before:left-[5px] absolute before:absolute bg-orange-600 before:bg-stone-600 w-3 before:w-0.5 h-3 before:h-1"></span>
{/snippet}

<ol class="mx-auto my-8 px-4 max-w-3xl text-white">
    {#each days as day (day.date)}
        <li class="relative pb-8 pl-6 border-stone-600 last:border-transparent border-l-2">
            {@render dot()}
            <p class="mb-3 text-gold">
                {#if day.since}
                    <span class="text-gray">Some time between</span>
                    <time datetime={day.since}>{day.since}</time>
                    <span class="text-gray">and</span>
                    <time datetime={day.date}>{day.date}</time>
                {:else}
                    <time datetime={day.date}>{day.date}</time>
                {/if}
            </p>
            {#if !single}
                <p class="-mt-2 mb-3 text-gray text-sm">
                    {#each counts(day) as [k, color, n], i (k)}
                        {i ? ', ' : ''}<span class={color}>{n}</span> {k}
                    {/each}
                </p>
            {/if}
            <div class="flex flex-col gap-3">
                {#each day.maps as m (m.id)}
                    {@render entry(m)}
                {/each}
            </div>
        </li>
    {/each}
    {#if startNote !== null}
        <li class="relative pl-6 border-transparent border-l-2">
            {@render dot()}
            <time datetime={start} class="block mb-1 text-gold">{start}</time>
            <p class="text-gray text-sm">{startNote ?? 'Started tracking. Everything listed at this point may have been released earlier.'}</p>
            {#if first}
                <div class="mt-3">
                    <!-- the "listed" line would read as a relisting; the note above covers it -->
                    {@render entry({ ...first, changes: first.changes.filter((c) => c.field !== 'listed') })}
                </div>
            {/if}
        </li>
    {/if}
</ol>
