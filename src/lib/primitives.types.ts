import type { PyProxy } from "pyodide/ffi";
import * as THREE from "three";

// primitive is a build123d entity
export interface Primitive {
  proxy?: PyProxy;
  id: string;
}

// export class Face implements Primitive {
//   proxy: PyProxy = {} as PyProxy;
//   mesh: THREE.Mesh;
// }

export interface Face extends Primitive {
  mesh: THREE.Object3D;
}
