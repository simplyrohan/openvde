<script>
  import { Canvas } from '@threlte/core';
  import Scene from '../routes/Scene.svelte';

  let { children } = $props();
</script>

<Canvas renderMode="always">
  {@render children?.()}
</Canvas>
