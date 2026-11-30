<script lang="ts">
  // we'll need to implement a "context" to make sure to get the model at the current timeline position
  import { onMount } from 'svelte';
  import { selected } from '../../selected.svelte';
  import { Trash } from '@lucide/svelte';
  import { FaceExpr } from './FaceExpr';

  let { value = $bindable() }: { value: FaceExpr | undefined } = $props();

  onMount(() => {
    if (!value) {
      console.log('no value, creating new expression');
      console.log('populating with selected faces');

      value = new FaceExpr(selected.faces);
    } else {
      // one thing to think about: how could this break when the timeline changes
      selected.faces = value.fields;
    }
  });

  $effect(() => {
    if (!value) return;

    value.fields = selected.faces;
  });
</script>

<div class="face-selector">
  {#each selected.faces as selection (selection.id)}
    <span class="face">
      <span>{selection.id}</span>
      <button
        onclick={() => {
          let ind = selected.faces.indexOf(selection);
          selected.faces.splice(ind, 1);
        }}
      >
        <Trash />
      </button>
    </span>
  {:else}
    <p class="error">No faces selected</p>
  {/each}
</div>

<style lang="scss">
  @use '../../../styles/abstracts' as *;

  .face-selector {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;

    padding: $spacing * 3;
    border-radius: $radius-md;

    background-color: rgba($bg-3, 0.6);

    min-height: 2rem;

    .face {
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
