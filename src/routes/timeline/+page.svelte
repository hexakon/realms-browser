<script lang="ts">
    import Timeline from '$lib/Timeline.svelte';
    let { data } = $props();
</script>

<svelte:head>
    <title>Realms Library Timeline</title>
    <meta name="description" content="See the full timeline of Realms maps availability and changes (since 22 July 2026)!">
</svelte:head>

<h1 class="mt-10 font-bold text-white text-2xl md:text-5xl text-center">TIMELINE</h1>

<Timeline days={data.days} start={data.start} />
