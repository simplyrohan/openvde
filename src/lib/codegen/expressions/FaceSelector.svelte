<script lang="ts">
  import { onMount } from 'svelte';
  import { selected } from '../../selected.svelte';
  import { Trash } from '@lucide/svelte';
  import { FaceExpr } from './FaceExpr.svelte';

  let { expr = $bindable() }: { expr: FaceExpr | undefined } = $props();

  let valid = $derived(expr?.validate() ?? true);
  let focused = $state(false);

  onMount(() => {
    if (!expr) {
      console.log('no value, creating new expression');
      // console.log('populating with selected faces');

      expr = new FaceExpr($state.snapshot(selected.faces));
    } else {
      selected.faces = $state.snapshot(expr.fields);
    }
  });

  // updates faces to selection while focused
  $effect(() => {
    if (focused) {
      expr!.fields = $state.snapshot(selected.faces); // using snapshot because this is manual; we don't want it to update when not focused
    }
  });
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<div
  class="face-selector"
  class:error={!(valid == true)}
  bind:focused
  tabindex="0"
  onfocus={() => {
    selected.faces = $state.snapshot(expr!.fields);
  }}
>
  {#each expr?.fields as face (face.id)}
    <span class="face">
      <span>{face.id}</span>
      <button
        onclick={(e) => {
          e.preventDefault();
          focused = true;
          let ind = selected.faces.findIndex((f) => f.id == face.id);
          if (ind == -1) {
            console.warn('could not find face in selection, skipping');
            return;
          }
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

    min-height: 2rem;

    // .error {
    //   // todo
    // }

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
