import type { Face } from '$lib/primitives.svelte';
// import * as THREE from "three";

export let selected: { faces: Face[] } = $state({ faces: [] });
