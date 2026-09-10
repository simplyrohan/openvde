<script lang="ts">
  import type { Studio } from '$lib/codegen/codegen.svelte';
  import { DraftFeature, Feature } from '$lib/codegen/tools.svelte';
  import { LoaderCircle } from '@lucide/svelte';
  import { flip } from 'svelte/animate';
  import { cubicOut } from 'svelte/easing';

  let {
    studio,
    draft = $bindable(),
    boundTo = $bindable(),
  }: {
    studio: Studio;
    draft: DraftFeature | undefined;
    boundTo: Feature | undefined;
  } = $props();
</script>

<div class="timeline">
  <span>Timeline</span>
  {#each studio.timeline.items as feature (feature.id)}
    {let Icon = feature.tool.icon}
    <button
      class="timeline-item"
      animate:flip={{ duration: 250, easing: cubicOut }}
      onclick={() => {
        draft = new DraftFeature(feature.tool);
        boundTo = feature;
      }}
      >{#if feature.state == 'regening'}<LoaderCircle />{:else}<Icon />{/if}
      {feature.tool.toolName}</button
    >
  {/each}
</div>

<style lang="scss">
  @use '../../../styles/abstracts' as *;

  .timeline {
    position: absolute;
    left: 2rem;
    bottom: 2rem;

    display: flex;
    flex-direction: column;
    gap: 0.75rem;

    padding: 1rem;

    background-color: rgba($bg-2, 0.6);
    backdrop-filter: blur(2rem);

    border: $hairline 0.75px solid;
    border-radius: $radius-xl;

    .timeline-item {
      display: flex;
      gap: 0.5rem;
      align-items: center;

      font-size: 1.1rem;

      width: 100%;
      border-radius: $radius-sm;
      padding: 0.5rem;

      transition: background-color 0.2s ease-in-out;
      &:hover {
        background-color: rgba($bg-3, 0.4);
        cursor: pointer;
      }
    }
  }
</style>
