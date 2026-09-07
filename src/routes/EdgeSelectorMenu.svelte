<script lang="ts">
  import { Expression } from '$lib/codegen/expressions.svelte';
  import { edgeSelectorExpression } from '$lib/codegen/expressions/edgeSelector';
  // todo: onmount if no values then inherit selected, otherwise overwrite selected.
  // todo: errors if invalid binding
  import { getShallowEdge, type ShallowEdge } from '$lib/primitives.svelte';
  import { onMount } from 'svelte';
  import { selected } from './selected.svelte';
  import { Trash } from '@lucide/svelte';

  let { value = $bindable() }: { value: Expression<ShallowEdge[]> } = $props();

  // value = new Expression(edgeSelectorExpression, []);
  onMount(() => {
    value = new Expression(edgeSelectorExpression, []);
  });

  $effect(() => {
    // console.log('update');
    value.fields = $state.snapshot(selected.edges.map(getShallowEdge));
  });
</script>

<div class="edge-selector">
  {#each selected.edges as selection (selection.id)}
    <span class="edge">
      <span>{selection.id}</span>
      <button
        onclick={() => {
          let ind = selected.edges.indexOf(selection);
          selected.edges.splice(ind, 1);
        }}
      >
        <Trash />
      </button>
    </span>
  {:else}
    <p class="error">No edges selected</p>
  {/each}
</div>

<style lang="scss">
  @use '../styles/abstracts' as *;

  .edge-selector {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;

    padding: $spacing * 3;
    border-radius: $radius-md;

    background-color: rgba($bg-3, 0.6);

    min-height: 2rem;

    .edge {
      display: flex;
      gap: 0.5rem;
      justify-content: space-between;

      color: $secondary;

      span {
        font-weight: 500;
      }

      transition: color 0.2s;
      &:hover {
        color: $white;
      }
    }
  }
</style>
