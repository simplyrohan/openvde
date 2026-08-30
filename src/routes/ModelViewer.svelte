<script lang="ts">
  import { T } from '@threlte/core';
  import * as THREE from 'three';
  import { selected } from './selected.svelte';
  import type { Edge, Face } from '$lib/primitives.svelte';
  import {
    defaultLines,
    defaultMesh,
    hoveredLines,
    hoveredMesh,
    selectedLines,
    selectedMesh,
  } from '$lib/config.svelte';
  // import { colors } from '$lib/config';

  let { model }: { model: THREE.Group } = $props();

  let currentlyHovered: Face | Edge | undefined = $state(undefined);

  function isEdge(obj: any) {
    return Object.hasOwn(obj, 'edge');
  }

  $effect(() => {
    // console.log(model);
  });
  $effect(() => {
    // let current = currentlyHovered;

    if (!currentlyHovered) return;

    if (!isEdge(currentlyHovered)) {
      let current = currentlyHovered as Face;

      let index = selected.faces.findIndex((f) => f.id === current.id);

      if (index !== -1) {
        current.mesh.material = selectedMesh;
        // current.mesh.material.color.set(colors.selected); // handle on-off race conditions

        // hovering over selected.faces, do nothing
      } else {
        current.mesh.material = hoveredMesh;
      }

      // if (!selected.faces.includes(current)) current?.material.color.set(0x00ff00);

      return () => {
        let index = selected.faces.findIndex((f) => f.id === current.id);
        if (index !== -1) {
          // hovering over selected.faces, do nothing
        } else {
          current.mesh.material = defaultMesh;
        }
      };
    } else {
      let current = currentlyHovered as Edge;

      let index = selected.edges.findIndex((f) => f.id === current.id);

      if (index !== -1) {
        current.edge.material = selectedLines; // handle on-off race conditions
        // hovering over selected.faces, do nothing
      } else {
        current.edge.material = hoveredLines;
      }

      // if (!selected.faces.includes(current)) current?.material.color.set(0x00ff00);

      return () => {
        let index = selected.edges.findIndex((f) => f.id === current.id);
        if (index !== -1) {
          // hovering over selected.faces, do nothing
        } else {
          current.edge.material = defaultLines;
        }
      };
    }
  });
</script>

<T.Group
  is={model}
  onpointermove={(e) => {
    e.stopPropagation();

    if (Object.hasOwn(e.object.userData, 'edge')) {
      currentlyHovered = e.object.userData.edge;
    } else {
      currentlyHovered = e.object.userData.face;
    }
  }}
  onpointerleave={(e) => {
    e.stopPropagation();

    currentlyHovered = undefined;
  }}
  onclick={(e) => {
    e.stopPropagation();

    console.log('CLICK', e.object.userData);

    if (Object.hasOwn(e.object.userData, 'edge')) {
      let edge: Edge = e.object.userData.edge;

      let index = selected.edges.findIndex((f) => f.id === edge.id);

      if (index !== -1) {
        // console.log('unselecting');
        edge.edge.material = defaultLines;

        selected.edges.splice(index, 1);
      } else {
        // console.log('selecting');
        selected.edges = [...selected.edges, edge];
        edge.edge.material = selectedLines;
      }
    } else {
      let face: Face = e.object.userData.face;
      // console.log(face);

      let index = selected.faces.findIndex((f) => f.id === face.id);

      if (index !== -1) {
        // console.log('unselecting');
        face.mesh.material = selectedMesh;

        selected.faces.splice(index, 1);
        // selected.faces = selected.faces.filter((value) => value.id != face.id);
      } else {
        // console.log('selecting');
        selected.faces = [...selected.faces, face];
        face.mesh.material = selectedMesh;
      }
    }
  }}
></T.Group>
