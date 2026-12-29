<script lang="ts" module>
    // Maps below this id were released before tracking began, so a first sighting
    // after launch is a relisting. Not derivable from the db: 1076-1078 first
    // showed up on 07-31.
    export const FIRST_ID_AFTER_LAUNCH = 1076;
</script>

<script lang="ts">
    import { resolve } from '$app/paths';
    import type { Change, Day, Entry } from '$lib/server/history';
    import { MAPPING } from '$lib/Map.svelte';

    // single: all entries are the same map, so skip the per-entry map header
    // startNote: replaces the "started tracking" text; null hides that entry entirely
    // first: the map as recorded at start, shown under startNote
    let { days, start, single = false, startNote, first }: { days: Day[]; start: string; single?: boolean; startNote?: string | null; first?: Entry } = $props();

    const LABELS: Record<string, string> = { recommendedPlayers: 'players', image: 'icon' };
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
    const COLOR: Record<string, string> = Object.fromEntries(COUNTS);
    const counts = (day: Day) => COUNTS.map(([k, color]) => [k, color, day.maps.filter((m) => kind(m) === k).length] as const).filter(([, , n]) => n);
    // first sightings (added / first relisting) carry the whole map as "changes"; the map page has those
    const shown = (m: Entry) => (!single && m.changes.some((c) => c.field === 'listed' && c.old === null) ? m.changes.filter((c) => c.field === 'listed') : m.changes);
    const show = (field: string, v: string | null) => (field === 'type' ? (MAPPING[v ?? ''] ?? v) : v) || '(none)';
    // a delisting that came with field edits needs the full row, so it goes with "changed".
    // relisting always bumps the version, which the card shows, so relisted stays a card.
    const group = (m: Entry) => (kind(m) !== 'relisted' && shown(m).length > 1 ? 'changed' : kind(m));
    const versionOnly = (m: Entry) => m.changes.every((c) => c.field === 'version');
    const groups = (day: Day) => COUNTS.map(([k, color]) => [k, color, day.maps.filter((m) => group(m) === k)] as const).filter(([, , ms]) => ms.length);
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
                {#each shown(m) as c (c.field)}
                    <li>
                        {#if c.field === 'listed'}
                            {@const k = kind(m)}
                            <span class={COLOR[k]}>{k === 'added' ? 'Added to Realms' : k === 'relisted' ? 'Relisted' : 'Delisted'}</span>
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

<!-- compact card for groups where only the map's identity matters (added/relisted/delisted), or only its version changed -->
{#snippet card(m: Entry, version?: Change)}
    <a href={mapHref(m.id)} class="group flex items-center gap-3 bg-stone-900 p-2 min-w-0">
        <img src={img(m.img)} alt="" width="160" height="160" loading="lazy" class="w-12 h-12 shrink-0" />
        <span class="min-w-0 text-sm wrap-break-word">
            <span class="group-hover:underline">{m.name}</span>
            <span class="font-five text-darkgray text-xs">#{m.id}</span>
            {#if version}
                <span class="block text-xs">
                    {#if version.old !== null}<span class="text-darkgray line-through">{version.old}</span> →{/if}
                    <span class="text-gray">{version.new}</span>
                </span>
            {/if}
        </span>
    </a>
{/snippet}

<!-- ponytail: checkbox + peer-checked instead of a click handler, these pages ship with csr = false (no JS) -->
{#snippet dot()}
    <input
        type="checkbox"
        aria-label="Hide maps"
        class="peer top-1 -left-[7px] absolute bg-orange-600 checked:bg-stone-500 hover:bg-orange-400 w-3 h-3 transition-colors appearance-none cursor-pointer"
    />
{/snippet}

<ol class="mx-auto my-8 px-4 max-w-3xl text-white">
    {#each days as day (day.date)}
        <!-- before: the line, from this dot's top to the next one's; the last dot has none -->
        <li class="last:before:hidden before:top-1 before:-bottom-1 before:-left-0.5 before:absolute relative before:bg-stone-600 pb-8 pl-6 border-transparent border-l-2 before:w-0.5">
            {@render dot()}
            <p class="mb-3 text-gold">
                {#if day.since}
                    <span class="text-gray">Some time between</span>
                    <time datetime={day.since}>{day.since}</time>
                    <span class="text-gray">and</span>
                {/if}
                <time datetime={day.date}>{day.date}</time>
            </p>
            {#if !single}
                <p class="-mt-2 mb-3 text-gray text-sm">
                    {#each counts(day) as [k, color, n], i (k)}
                        {i ? ', ' : ''}<span class={color}>{n}</span> {k}
                    {/each}
                </p>
            {/if}
            <div class="peer-checked:hidden flex flex-col gap-3">
                {#if single}
                    {#each day.maps as m (m.id)}
                        {@render entry(m)}
                    {/each}
                {:else}
                    {#each groups(day) as [k, color, ms] (k)}
                        {@const full = k === 'changed' ? ms.filter((m) => !versionOnly(m)) : []}
                        {@const cards = k === 'changed' ? ms.filter(versionOnly) : ms}
                        <div>
                            <p class="mb-1 text-sm {color}">{k}</p>
                            <div class="flex flex-col gap-3">
                                {#if cards.length}
                                    <div class="gap-3 grid grid-cols-2 sm:grid-cols-3">
                                        {#each cards as m (m.id)}
                                            {@render card(m, k === 'relisted' || k === 'changed' ? m.changes.find((c) => c.field === 'version') : undefined)}
                                        {/each}
                                    </div>
                                {/if}
                                {#each full as m (m.id)}
                                    {@render entry(m)}
                                {/each}
                            </div>
                        </div>
                    {/each}
                {/if}
            </div>
        </li>
    {/each}
    {#if startNote !== null}
        <li class="relative pl-6 border-transparent border-l-2">
            {@render dot()}
            <time datetime={start} class="block mb-1 text-gold">{start}</time>
            <p class="text-gray text-sm">{startNote ?? 'This site began tracking history.'}</p>
            {#if first}
                <div class="peer-checked:hidden mt-3">
                    <!-- the "listed" line would read as a relisting; the note above covers it -->
                    {@render entry({ ...first, changes: first.changes.filter((c) => c.field !== 'listed') })}
                </div>
            {/if}
        </li>
    {/if}
</ol>
