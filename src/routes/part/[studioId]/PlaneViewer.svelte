<script lang="ts">
  import * as THREE from 'three';
  import { T } from '@threlte/core';
  import type { IntersectionEvent } from '@threlte/extras';
  import { colors } from '$lib/config.svelte';
  import { selected } from '$lib/selected.svelte';
  import type { Plane } from '$lib/primitives.svelte';

  let { plane }: { plane: Plane } = $props();
</script>

{#if plane.visible}
  <T.PlaneHelper
    args={[plane.three, 50, 0x808080]}
    material.visible={false}
    children.0.material.side={THREE.DoubleSide}
    children.0.material.color={plane.selected
      ? colors.selected
      : plane.hovered
        ? colors.hovered
        : 0x808080}
    onpointerenter={(event: IntersectionEvent<MouseEvent>) => {
      event.stopPropagation();
      plane.hovered = true;
    }}
    onpointerleave={(event: IntersectionEvent<MouseEvent>) => {
      event.stopPropagation();
      plane.hovered = false;
    }}
    onclick={(event: IntersectionEvent<MouseEvent>) => {
      event.stopPropagation();
      if (plane.selected) {
        const index = selected.planes.findIndex(
          (selection) => selection.binding.id === plane.binding.id,
        );
        selected.planes.splice(index, 1);
      } else {
        selected.planes.push(plane.getShallow());
      }
    }}
  />
{/if}
