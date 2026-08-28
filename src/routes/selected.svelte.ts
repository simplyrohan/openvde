import { studio } from '$lib/codegen/codegen.svelte';
import type { Face } from '$lib/primitives.svelte';
// import * as THREE from "three";

export let selected: { faces: Face[] } = $state({ faces: [] });
