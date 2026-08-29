import { studio } from '$lib/codegen/codegen.svelte';
import type { Face } from '$lib/primitives.svelte';
// import * as THREE from "three";

export const selected: { faces: Face[] } = $state({ faces: [] });
