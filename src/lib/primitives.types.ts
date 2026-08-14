import type { PyProxy } from "pyodide/ffi";
import * as THREE from "three";

export interface Primitive {
  proxy: PyProxy;
}

// export class Face implements Primitive {
//   proxy: PyProxy = {} as PyProxy;
//   mesh: THREE.Mesh;
// }

interface Face extends Primitive {
  proxy: PyProxy;
  mesh: THREE.Mesh;
}
