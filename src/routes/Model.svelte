<script lang="ts">
  import { T } from "@threlte/core";
  import * as THREE from "three";
  import { objectDirection } from "three/tsl";

  let { model }: { model: THREE.Group } = $props();

  let currentlyHovered: THREE.Mesh | undefined = $state(undefined);

  $effect(() => {
    const current = currentlyHovered;

    if (!current) return;

    if (selected.includes(current)) {
      // hovering over selected, do nothing
    } else {
      current?.material.color.set(0xf0ff00);
    }

    // if (!selected.includes(current)) current?.material.color.set(0x00ff00);

    return () => {
      if (selected.includes(current)) {
        // hovering over selected, do nothing
      } else {
        current?.material.color.set(0x00ff00);
      }
      //   if (!selected.includes(current)) current?.material.color.set(0x00f000);
    };
  });

  let selected: THREE.Mesh[] = [];
</script>

<T.Group
  is={model}
  onpointermove={(e) => {
    e.stopPropagation();

    currentlyHovered = e.object;
  }}
  onpointerleave={(e) => {
    e.stopPropagation();

    currentlyHovered = undefined;
  }}
  onclick={(e) => {
    e.stopPropagation();

    if (selected.includes(e.object)) {
      e.object.material.color.set(0x00ff00);
      selected = selected.filter((value) => value != e.object);
    } else {
      selected.push(e.object);
      e.object.material.color.set(0xff0000);
    }
  }}
></T.Group>
