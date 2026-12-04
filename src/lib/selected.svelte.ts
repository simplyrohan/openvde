import type {
  ShallowEdge,
  ShallowFace,
  ShallowModel,
} from '$lib/primitives.svelte';
// import * as THREE from "three";

export const selected: {
  faces: ShallowFace[];
  edges: ShallowEdge[];
  models: ShallowModel[];
} = $state({
  faces: [],
  edges: [],
  models: [],
});
