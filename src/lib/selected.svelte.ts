import type { Edge, Face } from '$lib/primitives.svelte';
// import * as THREE from "three";

export const selected: { faces: Face[]; edges: Edge[] } = $state({
  faces: [],
  edges: [],
});
