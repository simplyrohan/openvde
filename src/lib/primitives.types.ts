import type { PyProxy } from "pyodide/ffi";

export interface Primitive {
  proxy: PyProxy;
}

export class Face implements Primitive {
  proxy: PyProxy = {} as PyProxy;
}
