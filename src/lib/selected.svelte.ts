import type {
  ShallowEdge,
  ShallowFace,
  ShallowModel,
  ShallowPlane,
} from '$lib/primitives.svelte';
// import * as THREE from "three";

export const selected: {
  faces: ShallowFace[];
  edges: ShallowEdge[];
  models: ShallowModel[];
  planes: ShallowPlane[];
} = $state({
  faces: [],
  edges: [],
  models: [],
  planes: [],
});
