import type { ShallowEdge, ShallowFace } from '$lib/primitives.svelte';
// import * as THREE from "three";

export const selected: { faces: ShallowFace[]; edges: ShallowEdge[] } = $state({
  faces: [],
  edges: [],
});
