<script lang="ts">
  import { T } from '@threlte/core';
  import { selected } from '$lib/selected.svelte';
  import type { Model } from '$lib/primitives.svelte';
  import { materials } from '$lib/config.svelte';
  import { type IntersectionEvent } from '@threlte/extras';

  let { model }: { model: Model } = $props();
</script>

{#if model.visible}
  <T.Group>
    {#each model.threeChildren as node (node.id)}
      <T
        is={node.three}
        material={materials[node.type][
          node.selected || model.selected
            ? 'selected'
            : node.hovered || model.hovered
              ? 'hovered'
              : 'default'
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
            // node.selected = false;

            if (node.type == 'edge') {
              selected.edges.splice(
                selected.edges.indexOf(node.getShallow()),
                1,
              );
            } else {
              selected.faces.splice(
                selected.faces.indexOf(node.getShallow()),
                1,
              );
            }
          } else {
            // node.selected = true;

            if (node.type == 'edge') {
              selected.edges.push(node.getShallow());
            } else {
              selected.faces.push(node.getShallow());
            }
          }
        }}
      ></T>
    {/each}
  </T.Group>
{/if}
