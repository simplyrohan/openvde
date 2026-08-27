// Primitives are objects that exist in the Python runtime and are a result of some AST

import { GLTFLoader, type GLTF } from 'three/examples/jsm/Addons.js';
import type { Binding } from './codegen/codegen.svelte';
import type { PyProxyKey } from './codegen/python.types';
import * as THREE from 'three';
import { exportModel } from './pyodide';
import { colors } from './config';

export abstract class Primitive {
  // abstract destroy(): void;
}

export class Model extends Primitive {
  binding?: Binding<Model>;

  three?: THREE.Group = $state<THREE.Group | undefined>();

  cleanup: () => any;

  constructor() {
    super();

    this.cleanup = $effect.root(() => {
      // $effect(() => {});
    });
  }

  destroy() {
    // super.destroy();

    this.cleanup();

    // i think this is necessary...?
    if (this.three instanceof THREE.Mesh || this.three instanceof THREE.Line)
      this.three.geometry.destroy();
  }
}

export interface Face extends Primitive {
  id: string;
  model: Model;
  mesh: THREE.Mesh;
  index: number;
}
