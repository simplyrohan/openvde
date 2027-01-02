<script lang="ts">
  import { defaultLines } from '$lib/config.svelte';
  import { T, useThrelte } from '@threlte/core';
  import { OrbitControls, interactivity } from '@threlte/extras';
  import type { Snippet } from 'svelte';
  import { selection } from '$lib/selected.svelte';

  interactivity({
    filter(hits) {
      // Filter before dispatch so an incompatible hit cannot obscure a valid one.
      switch (selection.active) {
        case 'faces':
          return hits.filter(({ object }) => object.userData.face);
        case 'edges':
          return hits.filter(({ object }) => object.userData.edge);
        case 'models':
          return [];
        default:
          return hits;
      }
    },
  });

  let { children }: { children: Snippet } = $props();

  const { size } = useThrelte();

  $effect(() => {
    defaultLines.resolution.set(size.current.width, size.current.height);
  });
</script>

<T.OrthographicCamera makeDefault position={[150, 150, 150]} zoom={1}>
  <OrbitControls />
  <T.DirectionalLight color={0xffffff} intensity={1} />
</T.OrthographicCamera>

<T.AmbientLight color={0xfffff} intensity={0.4} />
{@render children?.()}
