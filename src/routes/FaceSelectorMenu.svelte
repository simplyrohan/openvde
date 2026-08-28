<script lang="ts">
  // todo: onmount if no values then inherit selected, otherwise overwrite selected.
  // todo: errors if invalid binding
  import {
    getShallowFace,
    type Face,
    type ShallowFace,
  } from '$lib/primitives.svelte';
  import { selected } from './selected.svelte';
  import { Trash } from '@lucide/svelte';

  let { value = $bindable() }: { value: ShallowFace[] } = $props();

  $effect(() => {
    // console.log('update');
    value = $state.snapshot(selected.faces.map(getShallowFace));
  });
</script>

<div class="face-selector">
  {#each selected.faces as selection}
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
  @use '../styles/abstracts' as *;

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
