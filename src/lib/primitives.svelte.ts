// Primitives are objects that exist in the Python runtime and are a result of some AST

import {
  GLTFLoader,
  LineSegments2,
  type GLTF,
} from 'three/examples/jsm/Addons.js';
import {
  getShallowBinding,
  type Binding,
  type ShallowBinding,
} from './codegen/codegen.svelte';
import type { PyProxyKey } from './codegen/python.types';
import * as THREE from 'three';
import { exportModel } from './pyodide';
import { colors } from './config.svelte';

export abstract class Primitive {
  // abstract destroy(): void;
}

export interface ShallowModel {
  binding?: ShallowBinding<Model>;
}

export class Model extends Primitive {
  binding?: Binding<Model>;

  // three?: THREE.Group = $state<THREE.Group | undefined>();
  threeChildren: (Face | Edge)[] = $state([]);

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
    // if (this.three instanceof THREE.Mesh || this.three instanceof THREE.Line)
    //   this.three.geometry.destroy();
  }
}

export function getShallowModel(model: Model): ShallowModel {
  return { binding: getShallowBinding(model.binding!) };
}

// Shallow copy for AST gen
export interface ShallowFace {
  id: string;
  model: ShallowModel;
  index: number;
}

export interface Face extends Primitive {
  type: "face",
  id: string;
  model: Model;
  mesh: THREE.Mesh;
  index: number;

  selected: boolean;
  hovered: boolean;
}

// Shallow copy for AST gen
export interface ShallowEdge {
  id: string;
  model: ShallowModel;
  index: number;
}

export interface Edge extends Primitive {
  type: "edge",

  id: string;
  model: Model;
  edge: LineSegments2;
  index: number;

  selected: boolean;
  hovered: boolean;
}

export function getShallowFace(face: Face): ShallowFace {
  return { id: face.id, model: getShallowModel(face.model), index: face.index };
}

export function getShallowEdge(edge: Edge): ShallowEdge {
  return { id: edge.id, model: getShallowModel(edge.model), index: edge.index };
}
