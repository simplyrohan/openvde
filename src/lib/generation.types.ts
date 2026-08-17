import { type Face, type Primitive } from "./primitives.types";
import type { PyFeatureResult } from "./mesh.types";

export interface Generatable {
  generatesVariable: boolean; // if gen code will return value; expression vs statement

  genCode(...args: any): string | void;
  runDirect(...args: any): Primitive | PyFeatureResult; // remove featureresult, just use primitives
}

// Types that are generatable but not features/tools

export class Selector<
  P extends Primitive | Primitive[],
> implements Generatable {
  generatesVariable = false;

  mode: "manual" = "manual";

  selection?: P;

  static fromFaces(faces: Face[]) {
    let selector = new Selector<Face[]>();
    selector.mode = "manual";
    selector.selection = faces;

    return selector;
  }

  genCode(): string | void {}
  runDirect() {
    if (this.mode == "manual" && this.selection) {
      return this.selection;
    }
  }
}
