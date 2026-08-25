<script lang="ts">
  // import { Selector } from "$lib/generation.types";
  import type { Face } from "$lib/primitives.svelte";
  import { onMount } from "svelte";
  import { selected } from "./selected.svelte";
  import { Trash } from "@lucide/svelte";
  import { Expression } from "$lib/codegen/expressions.svelte";
  import { selectorExpression } from "$lib/codegen/expressions";

  let selector = new Expression(selectorExpression, selected.faces);

  let { value = $bindable() }: { value: Expression<Face[]> } = $props();

  $effect(() => {
    value = selector;
  });
</script>

<div class="face-selector">
  {#each selector.fields as selection}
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
