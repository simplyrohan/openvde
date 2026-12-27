<script lang="ts">
  import { Canvas } from '@threlte/core';
  import type { Snippet } from 'svelte';

  let { children }: { children?: Snippet } = $props();
</script>

<!-- svelte-ignore a11y_no_static_element_interactions -->
<div
  class="canvas-wrapper"
  onmousedown={(e) => {
    e.preventDefault();
  }}
>
  <Canvas renderMode="always">
    {@render children?.()}
  </Canvas>
</div>

<style>
  .canvas-wrapper {
    height: 100%;
  }
</style>
