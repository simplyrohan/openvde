<script lang="ts">
  import type { Selector } from "$lib/generation.types";
  import type { Face } from "$lib/primitives.types";
  import { selected } from "./selector.svelte";

  let { value = $bindable($derived(selected)) }: { value: Selector<Face[]> } = $props();

</script>

<div class="face-selector">select face</div>
