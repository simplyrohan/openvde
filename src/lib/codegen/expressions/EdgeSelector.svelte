<script lang="ts">
  import { onMount } from 'svelte';
  import { selected } from '../../selected.svelte';
  import { Trash } from '@lucide/svelte';
  import { EdgeExpr } from './EdgeExpr.svelte';

  let { expr = $bindable() }: { expr: EdgeExpr | undefined } = $props();

  let valid = $derived(expr?.validate() ?? false);
  let focused = $state(false);

  onMount(() => {
    if (!expr) {
      console.log('no value, creating new expression');
      // console.log('populating with selected edges');

      expr = new EdgeExpr($state.snapshot(selected.edges));
    } else {
      selected.edges = $state.snapshot(expr.fields);
    }
  });

  // updates edges to selection while focused
  $effect(() => {
    if (focused) {
      expr!.fields = $state.snapshot(selected.edges); // using snapshot because this is manual; we don't want it to update when not focused
    }
  });
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<div
  class="edge-selector"
  class:error={!(valid == true)}
  bind:focused
  tabindex="0"
  onfocus={() => {
    selected.edges = $state.snapshot(expr!.fields);
  }}
>
  {#each expr?.fields as edge (edge.id)}
    <span class="edge">
      <span>{edge.id}</span>
      <button
        onclick={(e) => {
          e.preventDefault();
          focused = true;
          let ind = selected.edges.findIndex((e) => e.id == edge.id);
          if (ind == -1) {
            console.warn('could not find edge in selection, skipping');
            return;
          }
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

    min-height: 2rem;

    // .error {
    //   // todo
    // }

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
