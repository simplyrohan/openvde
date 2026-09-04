<script lang="ts">
  import { Canvas } from '@threlte/core';
  import type { Snippet } from 'svelte';

  let { children }: { children?: Snippet } = $props();
</script>

<Canvas renderMode="always">
  {@render children?.()}
</Canvas>
