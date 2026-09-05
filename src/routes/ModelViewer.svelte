<script lang="ts">
  import { T } from '@threlte/core';
  import { selected } from './selected.svelte';
  import type { Edge, Face } from '$lib/primitives.svelte';
  import { materials } from '$lib/config.svelte';
  import { type IntersectionEvent } from '@threlte/extras';

  let { model }: { model: (Face | Edge)[] } = $props();
</script>

<T.Group>
  {#each model as node (node.id)}
    <T
      is={node.type == 'edge' ? node.edge : node.mesh}
      material={materials[node.type][
        node.selected ? 'selected' : node.hovered ? 'hovered' : 'default'
      ]}
      onpointerenter={(e: IntersectionEvent<MouseEvent>) => {
        e.stopPropagation();
        node.hovered = true;
      }}
      onpointerleave={(e: IntersectionEvent<MouseEvent>) => {
        e.stopPropagation();
        node.hovered = false;
      }}
      onclick={(e: IntersectionEvent<MouseEvent>) => {
        e.stopPropagation();
        if (node.selected) {
          node.selected = false;

          // would be better to have this derived or auto computed
          // we risk messing up state maching
          // better to let svelte do it
          if (node.type == 'edge') {
            selected.edges.splice(selected.edges.indexOf(node), 1);
          } else {
            selected.faces.splice(selected.faces.indexOf(node), 1);
          }
        } else {
          node.selected = true;

          if (node.type == 'edge') {
            selected.edges.push(node);
          } else {
            selected.faces.push(node);
          }
        }
      }}
    ></T>
  {/each}
</T.Group>
