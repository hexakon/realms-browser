<script lang="ts">
    import { resolve } from '$app/paths';
    import type { Change } from '$lib/server/history';
    // compact card for timeline groups where only the map's identity matters (added/relisted/delisted)
    let { id, name, img, version }: { id: number; name: string; img: string; version?: Change } = $props();
</script>

<a href={resolve('/[id]', { id: String(id) })} class="group flex items-center gap-3 bg-stone-900 p-2 min-w-0">
    <img src={resolve('/img/[key].png', { key: img })} alt="" width="160" height="160" loading="lazy" class="w-12 h-12 shrink-0" />
    <span class="min-w-0 text-sm wrap-break-word">
        <span class="group-hover:underline">{name}</span>
        <span class="font-five text-darkgray text-xs">#{id}</span>
        {#if version}
            <span class="block text-xs">
                {#if version.old !== null}<span class="text-darkgray line-through">{version.old}</span> →{/if}
                <span class="text-gray">{version.new}</span>
            </span>
        {/if}
    </span>
</a>
