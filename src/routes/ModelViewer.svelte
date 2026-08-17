<script lang="ts">
  import { T } from "@threlte/core";
  import * as THREE from "three";
  import { selected } from "./selected.svelte";
  import type { Face } from "$lib/primitives.types";

  let { model }: { model: THREE.Group } = $props();

  let currentlyHovered: Face | undefined = $state(undefined);

  $effect(() => {
    console.log(model);
  })
  $effect(() => {
    const current = currentlyHovered;

    if (!current) return;

    let index = selected.faces.findIndex((f) => f.id === current.id);

    if (index !== -1) {
      current.mesh.material.color.set(0xff0000); // handle on-off race conditions

      // hovering over selected.faces, do nothing
    } else {
      current?.mesh.material.color.set(0xf0ff00);
    }

    // if (!selected.faces.includes(current)) current?.material.color.set(0x00ff00);

    return () => {
      let index = selected.faces.findIndex((f) => f.id === current.id);
      if (index !== -1) {
        // hovering over selected.faces, do nothing
      } else {
        current?.mesh.material.color.set(0x00ff00);
      }
      //   if (!selected.faces.includes(current)) current?.material.color.set(0x00f000);
    };
  });
</script>

<T.Group
  is={model}
  onpointermove={(e) => {
    e.stopPropagation();

    let face = e.object.userData.face;

    currentlyHovered = face;
  }}
  onpointerleave={(e) => {
    e.stopPropagation();

    currentlyHovered = undefined;
  }}
  onclick={(e) => {
    e.stopPropagation();

    let face: Face = e.object.userData.face;
    console.log(face);

    let index = selected.faces.findIndex((f) => f.id === face.id);

    if (index !== -1) {
      console.log("unselecting");
      face.mesh.material.color.set(0x00ff00);

      selected.faces.splice(index, 1);
      // selected.faces = selected.faces.filter((value) => value.id != face.id);
    } else {
      console.log("selecting");
      selected.faces.push(face);
      face.mesh.material.color.set(0xff0000);
    }
  }}
></T.Group>
