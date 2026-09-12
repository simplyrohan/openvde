<script lang="ts">
  import type { Studio } from '$lib/codegen/codegen.svelte';
  import { Expression } from '$lib/codegen/expressions.svelte';
  import { faceSelector } from '$lib/codegen/expressions/faceSelector';
  // todo: onmount if no values then inherit selected, otherwise overwrite selected.
  // todo: errors if invalid binding
  // features and selectors hold shallow faces
  // we will map them to the current full faces on mount (based on index)
  // we'll need to implement a "context" to make sure to get the model at the current timeline position
  import { type ShallowFace } from '$lib/primitives.svelte';
  import { onMount } from 'svelte';
  import { selected } from '../selected.svelte';
  import { Trash } from '@lucide/svelte';

  let {
    studio,
    value = $bindable(),
  }: { studio: Studio; value: Expression<ShallowFace[]> | undefined } =
    $props();

  onMount(() => {
    if (!value) {
      console.log('no value, creating new expression');
      value = new Expression(faceSelector, []);
    } else {
      // get full faces from shallow
      console.log('populating face selector from feature')
      console.log('value.fields', value.fields)
      console.log('studio.model.threeChildren', studio.model.threeChildren)
      selected.faces = studio.model.threeChildren.filter(
        (f) => value!.fields.some((v) => v.id === f.id) && f.type == 'face',
      );
      console.log('selected.faces', selected.faces)
    }
  });

  $effect(() => {
    if (!value) return;

    value.fields = $state.snapshot(
      selected.faces.map((f) => {
        console.log(f);
        return f.getShallow();
      }),
    );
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
  @use '../../styles/abstracts' as *;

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
