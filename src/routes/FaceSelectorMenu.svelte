<script lang="ts">
  import { Selector } from "$lib/generation.types";
  import type { Face } from "$lib/primitives.types";
  import { onMount } from "svelte";
  import { selected } from "./selected.svelte";
  import { Trash } from "@lucide/svelte";

  let selector = Selector.fromFaces(selected.faces);

  let { value = $bindable() }: { value: Selector<Face[]> } = $props();

  $effect(() => {
    console.log("direct", selected.faces?.length);
    console.log("proxy", selector.selection?.length);
  });

  $effect(() => {
    value = selector;
  });
</script>

<div class="face-selector">
  {#each selector.selection as selection}
    <span class="face">
      <span>{selection.id}</span>
      <button onclick={() => {
        let ind = selected.faces.indexOf(selection);
        selected.faces.splice(ind, 1);
      }}>
        <Trash />
      </button>
    </span>
  {:else}
    <p class="error">No faces selected</p>
  {/each}
</div>

<style lang="scss">
  @use "../styles/abstracts" as *;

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
