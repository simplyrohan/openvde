<script lang="ts">
  import { Trash } from '@lucide/svelte';
  import { onMount } from 'svelte';
  import { selected } from '../../selected.svelte';
  import { ModelExpr } from './ModelExpr.svelte';

  let { expr = $bindable() }: { expr: ModelExpr } = $props();

  let valid: true | string = $state(true);

  onMount(() => {
    if (!expr) {
      expr = new ModelExpr(selected.models);
    } else {
      selected.models = expr.fields;
    }
  });

  $effect(() => {
    if (!expr) return;

    expr.fields = selected.models;
    valid = expr.validate();
  });
</script>

<div class="model-selector" class:error={!(valid == true)}>
  {#each selected.models as selection (selection.binding!.id)}
    <span class="model">
      <span>{selection.binding!.name}</span>
      <button
        onclick={() => {
          let ind = selected.models.indexOf(selection);
          selected.models.splice(ind, 1);
        }}
      >
        <Trash />
      </button>
    </span>
  {:else}
    <p class="error">No models selected</p>
  {/each}
</div>

<style lang="scss">
  @use '../../../styles/abstracts' as *;

  .model-selector {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;

    padding: $spacing * 3;
    border-radius: $radius-md;

    background-color: rgba($bg-3, 0.6);

    min-height: 2rem;

    .model {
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
