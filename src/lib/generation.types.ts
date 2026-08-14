import type { PyProxy } from "pyodide/ffi";
import { Face, type Primitive } from "./primitives.types";

export interface Generatable {
  generatesVariable: boolean; // if gen code will return value; expression vs statement

  genCode(...args: any): string | void;
  runDirect(...args: any): Primitive | PyProxy;
}

// Types that are generatable but not features/tools

export class Selector<P extends Primitive | Primitive[]> implements Generatable {
  generatesVariable = false;

  genCode(): string | void {}
  runDirect(): P {
    // return new PyProxy();
    return new Face();
  }
}
