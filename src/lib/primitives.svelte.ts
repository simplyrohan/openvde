// Primitives are objects that exist in the Python runtime and are a result of some AST

import { LineSegments2 } from 'three/examples/jsm/Addons.js';
import * as THREE from 'three';

import { ast } from 'py-ast';
import { destroyProxy } from '$lib/exec-bd';
import type { PyProxyKey } from './codegen/python.types';
import { selected } from './selected.svelte';

export abstract class Primitive<TShallow> {
  // abstract destroy(): void;
  abstract getShallow(): TShallow;
}

// Static binding for AST generation
export interface ShallowBinding<T = unknown> {
  id: string;
  name: string;
  proxyKey?: PyProxyKey<T>;
  revision: number;
  readonly immutable?: boolean;
}

export function getBindingAST(binding: ShallowBinding) {
  return ast.Name(`_objects__${binding.id}`);
}

// wrapper for Python runtime object
export class Binding<T = unknown> extends Primitive<ShallowBinding> {
  readonly id = crypto.randomUUID().replace(/-/g, ''); // python-safe uuid
  name = $state('');

  proxyKey = $state<PyProxyKey<T> | undefined>();

  revision = $state(0);

  constructor(
    name: string,
    public readonly immutable = false,
  ) {
    super();
    this.name = name;
  }

  async replaceProxy(key: PyProxyKey<T>) {
    const old = this.proxyKey;

    this.proxyKey = key;
    this.revision++;

    if (old && old !== key) {
      console.log('destroying old proxy', this.name);
      await destroyProxy(old);
    }
  }

  async clearProxy() {
    const old = this.proxyKey;

    this.proxyKey = undefined;

    if (old) {
      console.log('destroying old proxy', this.name);
      await destroyProxy(old);
    }
  }

  // toJSON() {
  //   return {
  //     id: this.id,
  //     proxyKey: this.proxyKey,
  //     name: this.name,
  //   };
  // }

  getShallow() {
    return {
      id: this.id,
      name: this.name,
      proxyKey: this.proxyKey,
      revision: this.revision,
      immutable: this.immutable,
    };
  }
}

export interface ShallowModel {
  binding?: ShallowBinding<Model>;
}

export class Model extends Primitive<ShallowModel> {
  selected = $derived(
    selected.models.some((model) => model.binding?.id === this.binding?.id),
  );
  hovered = $state(false);
  visible = $state(true);
  binding?: Binding<Model>;

  // three?: THREE.Group = $state<THREE.Group | undefined>();
  threeChildren: (Face | Edge)[] = $state([]);

  cleanup: () => void;

  constructor() {
    super();

    this.cleanup = () => {};
  }

  destroy() {
    // super.destroy();

    this.cleanup();
  }

  getShallow() {
    if (!this.binding) {
      throw new Error('cannot get shallow model without binding');
    }
    return { binding: this.binding.getShallow() };
  }
}

export interface ShallowPlane {
  binding: ShallowBinding<Plane>;
}

export class Plane extends Primitive<ShallowPlane> {
  selected = $derived(
    selected.planes.some((plane) => plane.binding.id === this.binding.id),
  );
  hovered = $state(false);
  visible = $state(true);

  constructor(
    public binding: Binding<Plane>,
    public three: THREE.Plane,
  ) {
    super();
  }

  getShallow() {
    return { binding: this.binding.getShallow() };
  }
}

// Shallow copy for AST gen
export interface ShallowFace {
  id: string;
  model: ShallowModel;
  index: number;
}

interface IndexedPrimitive {
  type: 'face' | 'edge';
  id: string;
  model: Model;
  three: THREE.Mesh;
  index: number;

  selected: boolean;
  hovered: boolean;
}

export class Face extends Primitive<ShallowFace> implements IndexedPrimitive {
  type: 'face' = 'face' as const;

  // selected = $state(false);
  selected = $derived(
    selected.faces.some(
      (f) => f.id === this.id && f.model.binding?.id === this.model.binding?.id,
    ),
  );

  hovered = $state(false);

  constructor(
    public id: string,
    public model: Model,
    public three: THREE.Mesh<any, any, any>,
    public index: number,
  ) {
    super();
  }

  getShallow() {
    return { id: this.id, model: this.model.getShallow(), index: this.index };
  }
}

// Shallow copy for AST gen
export interface ShallowEdge {
  id: string;
  model: ShallowModel;
  index: number;
}

export class Edge extends Primitive<ShallowEdge> implements IndexedPrimitive {
  type = 'edge' as const;

  // selected = $state(false);
  selected = $derived(
    selected.edges.some(
      (e) => e.id === this.id && e.model.binding?.id === this.model.binding?.id,
    ),
  );
  hovered = $state(false);

  constructor(
    public id: string,
    public model: Model,
    public three: LineSegments2,
    public index: number,
  ) {
    super();
  }

  getShallow() {
    return { id: this.id, model: this.model.getShallow(), index: this.index };
  }
}
