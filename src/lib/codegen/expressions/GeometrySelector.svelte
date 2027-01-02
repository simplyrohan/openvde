<script lang="ts" generics="K extends SelectorType">
  import { Trash } from '@lucide/svelte';
  import { onDestroy } from 'svelte';
  import {
    clearSelection,
    selected,
    selection,
    type SelectorType,
  } from '$lib/selected.svelte';
  import type { Expression } from '../expressions.svelte';

  type Items = (typeof selected)[K];
  let { type, expr }: { type: K; expr: Expression<Items> } = $props();
  let root: HTMLDivElement;
  let focused = $state(false);

  function focus() {
    if (focused) return;
    focused = true;
    clearSelection(type);

    // An empty field adopts the current selection. Otherwise restore its draft.
    if (expr.fields.length)
      selected[type] = $state.snapshot(expr.fields) as Items;
  }

  function blur() {
    if (!focused) return;
    focused = false;
    selection.active = undefined;
  }

  onDestroy(blur);

  $effect(() => {
    if (focused && selection.active === type) {
      expr.fields = $state.snapshot(selected[type]) as Items;
    }
  });
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<div
  class="geometry-selector"
  class:model-selector={type === 'models'}
  class:error={expr.validate() !== true}
  bind:this={root}
  tabindex="0"
  onfocusin={focus}
  onfocusout={(event) => {
    if (!root.contains(event.relatedTarget as Node | null)) blur();
  }}
>
  {#each expr.fields as item, index}
    {@const label = 'id' in item ? item.id : item.binding?.name}
    <span class="item">
      <span>{label}</span>
      <button
        aria-label={`Remove ${label}`}
        onclick={() => {
          root.focus();
          selected[type].splice(index, 1);
        }}
      >
        <Trash />
      </button>
    </span>
  {:else}
    <p class="error">No {type} selected</p>
  {/each}
</div>

<style lang="scss">
  @use '../../../styles/abstracts' as *;

  .geometry-selector {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    min-height: 2rem;
  }

  .model-selector {
    padding: $spacing * 3;
    border-radius: $radius-md;
    background-color: rgba($bg-3, 0.6);
  }

  .item {
    display: flex;
    gap: 0.5rem;
    justify-content: space-between;
    color: $secondary;
    transition: color 0.2s;

    span {
      font-weight: 500;
    }

    &:hover {
      color: $white;
    }
  }
</style>
