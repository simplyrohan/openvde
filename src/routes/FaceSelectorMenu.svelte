<script lang="ts">
  import { Selector } from "$lib/generation.types";
  import type { Face } from "$lib/primitives.types";
  import { onMount } from "svelte";
  import { selected } from "./selected.svelte";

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
  Selected Faces:
  {#each selector.selection as selection}
    {selection.id},
  {/each}
</div>
