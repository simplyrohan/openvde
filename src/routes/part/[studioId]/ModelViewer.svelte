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
          const items = node.type === 'edge' ? selected.edges : selected.faces;
          const index = items.findIndex(
            (item) =>
              item.id === node.id &&
              item.model.binding?.id === model.binding?.id,
          );
          if (index === -1) items.push(node.getShallow());
          else items.splice(index, 1);
        }}
      ></T>
    {/each}
  </T.Group>
{/if}
