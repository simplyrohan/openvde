<script lang="ts">
  // todo: onmount if no values then inherit selected, otherwise overwrite selected.
  // todo: errors if invalid binding
  import { Trash } from '@lucide/svelte';
  import { onMount } from 'svelte';
  import { selected } from '../../selected.svelte';
  import { EdgeExpr } from './EdgeExpr.svelte';

  let { expr = $bindable() }: { expr: EdgeExpr } = $props();

  let valid: true | string = $state(true);

  onMount(() => {
    if (!expr) {
      console.log('no value, creating new expression');
      console.log('populating with selected edges');

      expr = new EdgeExpr(selected.edges);
    } else {
      // one thing to think about: how could this break when the timeline changes
      selected.edges = expr.fields;
    }
  });

  $effect(() => {
    if (!expr) return;

    expr.fields = selected.edges;
    valid = expr.validate();
  });
</script>

<div class="edge-selector" class:error={!(valid == true)}>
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
  @use '../../../styles/abstracts' as *;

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
