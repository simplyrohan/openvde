<script lang="ts">
  import type { Studio } from '$lib/codegen/codegen.svelte';
  import { backOut } from 'svelte/easing';
  import { fly } from 'svelte/transition';

  let { studio }: { studio: Studio } = $props();
</script>

{#if studio.loadingStatus.state == 'regening'}
  <div
    class="loading-spinner"
    transition:fly={{ duration: 350, y: -100, opacity: 0, easing: backOut }}
  >
    <span
      >Regenerating {studio.loadingStatus.currentFeature?.tool
        .toolName}...</span
    >
  </div>
{/if}

<style lang="scss">
  @use '../../../styles/abstracts' as *;
  @use '../../../styles/widgets' as widgets;

  .loading-spinner {
    @include widgets.overlay();

    left: 50%;
    transform: translateX(-50%);

    top: 2rem;

    display: flex;
    flex-direction: column;
    gap: 0.75rem;

    padding: 1rem;

    border-radius: $radius-xl;
  }
</style>
