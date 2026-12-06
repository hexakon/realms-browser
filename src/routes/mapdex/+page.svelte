<script lang="ts">
    import { resolve } from '$app/paths';
    let { data } = $props();
    const COLORS: Record<string, string> = {
        MINIGAME: 'bg-red',
        ADVENTUREMAP: 'bg-blue',
        EXPERIENCE: 'bg-green',
        WORLD_TEMPLATE: 'bg-darkaqua',
        INSPIRATION: 'bg-gold'
    };
    const count = (f: (m: { type: string; listed: boolean }) => boolean) => data.maps.filter(f).length;
    const byType = (type: string) => count(m => m.type === type);
</script>

<svelte:head>
    <title>Realms Library Mapdex</title>
    <meta name="description" content="An atlas of every Realms map ever">
</svelte:head>

<h1 class="mt-10 font-bold text-white text-2xl md:text-5xl text-center">MAPDEX</h1>

<div class="flex flex-col justify-center items-center gap-2 my-8 px-2 text-white text-center">
    <div class="flex flex-col justify-center items-center gap-2 max-w-250">
        <p>
            Since 2013, there have been approximately
            <span class="text-gray decoration-2 decoration-dotted underline underline-offset-2">{data.maps.length-56}</span>
            unique maps seen in Realms history.
        </p>
        <p>
            Since this site launched in 22 July 2026,
            <span class="text-lightpurple">{data.maps.length-byType('')}</span>
            (<span class="text-darkpurple">
                {((data.maps.length-byType('')) / (data.maps.length-56) * 100).toFixed(2)}%
            </span>) maps have been recorded:
        </p>
        <p>
            <span class="text-red">{byType('MINIGAME')}</span> minigames,
            <span class="text-blue">{byType('ADVENTUREMAP')}</span> adventures,
            <span class="text-green">{byType('EXPERIENCE')}</span> experiences,
            <span class="text-darkaqua">{byType('WORLD_TEMPLATE')}</span> world templates &
            <span class="text-gold">{byType('INSPIRATION')}</span> inspirations.
        </p>
        <p>
            Of those maps,
            <span class="text-darkred">{count(m => m.type !== '' && !m.listed)}</span>
                (<span class="text-darkred">
                    {(count(m => m.type !== '' && !m.listed) / (data.maps.length-byType('')) * 100).toFixed(2)}%
                </span>) are currently delisted.
        </p>
    </div>
</div>



<!-- ponytail: CSS-only toggle (:has/peer) so the page stays csr=false -->
<div class="group">
    <div class="flex flex-wrap justify-center gap-x-6 mt-4">
        {#each [['dim', 'Dim delisted'], ['hide-delisted', 'Hide delisted'], ['hide', 'Hide unknown']] as [id, text]}
            <label class="flex items-center has-focus-visible:outline text-white hover:text-orange-100 transition-colors cursor-pointer">
                <input type="checkbox" {id} class="sr-only peer">
                {text}:&nbsp;<span class="peer-checked:hidden">☐</span><span class="hidden peer-checked:inline">☑</span>
            </label>
        {/each}
    </div>
    <div class="gap-1 grid grid-cols-10 md:grid-cols-25 mx-auto my-8 px-4 max-w-4xl">
        {#each data.maps as { type, listed }, i}
            <a href={resolve('/[id]', { id: String(i + 1) })} aria-label="Map {i + 1}{listed ? '' : ' (delisted)'}" class="{COLORS[type] ?? 'bg-darkgray'} hover:opacity-60 aspect-square transition-transform"
                class:group-has-[#dim:checked]:opacity-60={!listed}
                class:group-has-[#dim:checked]:scale-80={!listed}
                class:group-has-[#hide:checked]:hidden={type === ''}
                class:group-has-[#hide-delisted:checked]:hidden={type !== '' && !listed}
            ></a>
        {/each}
    </div>
</div>

<div class="flex flex-col gap-3 mx-auto mb-20 px-2 max-w-250">
    <p class="font-bold text-white">
        Why are there so many unknown maps?
    </p>
    <p class="text-gray text-sm">
        Mojang's API only shows you the currently available maps, which means if a map is delisted (e.g. due to the new version breaking it), it won't show up again until it's fixed and relisted again.
    </p>
    <p class="mb-4 text-gray text-sm">
        I'm addressing the issue by committing every API call's result to a public GitHub repository and a database. Every map I catch this way will stay logged forever, but I can't do anything about the maps I haven't catched.
    </p>

    <p class="font-bold text-white">
        Why don't you just use <a href="https://minecraft.wiki/w/Java_Realms_Content_Creator_Program#List_of_maps" target="_blank" class="text-aqua decoration-2 underline underline-offset-2">the wiki page</a>?
    </p>
    <p class="mb-4 text-gray text-sm">
        It doesn't include map IDs and I don't want to randomly place maps into IDs. The order of maps in the blog post has no correlation to their ID, and there are plenty of invalid IDs (see next question).
    </p>

    <p class="font-bold text-white">
        Why am I estimating {data.maps.length-56} unique maps even though the last ID is at {data.maps.length}?
    </p>
    <p class="mb-4 text-gray text-sm">
        Because Oskar confirmed Sunken Stronghold was the 1000th map even though it has ID 1056, so there must've been at least 56 invalid or reuploaded maps prior to it. Honestly, given that it took us more than 10 years to hit 1000 maps, I'm surprised the number isn't higher.
    </p>

    <p class="font-bold text-white">
        Why are there so many unknown maps <i>after</i> the site launch?
    </p>
    <p class="text-gray text-sm">
        Mojang's API is annoying to auth against, and my friend Plagiatus's website <a href="https://realmshub.com" target="_blank" class="text-aqua decoration-2 underline underline-offset-2">RealmsHub</a> has a public endpoint for grabbing available Realms maps. It works great for its intended use case, but unreliable for a daily cron job. Unfortunately I was lazy and went with it anyway, so letting it run for 4 months resulted in A LOT of dropped dates.
    </p>
    <p class="mb-4 text-gray text-sm">
        As of 5 December 2026 I am calling Mojang's API directly.
    </p>

    <p class="font-bold text-white">
        Does this mean a lot of maps will stay unknown forever?
    </p>
    <p class="mb-4 text-gray text-sm">
        Unless Oskar provides some pro developer insight, such as by giving us the entire database...
    </p>
</div>

