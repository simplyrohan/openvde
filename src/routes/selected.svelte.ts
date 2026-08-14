import type { Face } from "$lib/primitives.types";
// import * as THREE from "three";

export let selected: { faces: Face[] } = $state({ faces: [] });
