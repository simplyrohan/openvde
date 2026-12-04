<script lang="ts">
  import type { Studio } from '$lib/codegen/codegen.svelte';
  import {
    cloneExpression,
    type Expression,
  } from '$lib/codegen/expressions.svelte';
  import {
    DraftFeature,
    Tool,
    type ToolConstructor,
  } from '$lib/codegen/tools.svelte';
  import { LoaderCircle } from '@lucide/svelte';
  import { flip } from 'svelte/animate';
  import { cubicOut } from 'svelte/easing';

  let {
    studio,
    draft = $bindable(),
    boundTo = $bindable(),
  }: {
    studio: Studio;
    draft: DraftFeature<Tool> | undefined;
    boundTo: Tool | undefined;
  } = $props();
</script>

<div class="timeline">
  <span>Timeline</span>
  {#each studio.timeline.items as feature (feature.id)}
    {let Icon = feature.icon}
    <button
      class="timeline-item"
      animate:flip={{ duration: 250, easing: cubicOut }}
      onclick={() => {
        draft = new DraftFeature(
          feature.constructor as ToolConstructor<typeof feature>,
          feature.bindings,
        );
        // draft.fields = $state.snapshot(feature.fields);
        // draft.fields = Object.fromEntries(
        draft.fields = Object.fromEntries(
          Object.entries(feature.fields).map(([key, value]) => [
            key,
            value && typeof value === 'object' && 'toAst' in value
              ? cloneExpression(value as Expression<any>)
              : $state.snapshot(value),
          ]),
        );

        // console.log('assigned', draft.fields)

        boundTo = feature;
      }}
      >{#if feature.state == 'regening'}<LoaderCircle />{:else}<Icon />{/if}
      {feature.toolName}</button
    >
  {/each}
  <input type="number" bind:value={studio.timeline.index} />
</div>

<style lang="scss">
  @use '../../../styles/abstracts' as *;
  @use '../../../styles/widgets' as widgets;

  .timeline {
    @include widgets.overlay();

    left: 2rem;
    bottom: 2rem;

    display: flex;
    flex-direction: column;
    gap: 0.75rem;

    position: static;
    padding: 1rem;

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
