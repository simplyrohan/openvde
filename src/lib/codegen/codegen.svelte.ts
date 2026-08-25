import * as ast from "py-ast";
import type { Module } from "py-ast";
import type { PyProxyKey } from "./python.types";
import type { Feature } from "./tools.svelte";

// CodeUnit is any python code snippet
// This is for concrete already generated objects (eg. output of feature)
export interface CodeUnit {
  // readonly id: string;

  readonly ast: readonly ast.StmtNode[];
  readonly bindings: readonly Binding<any>[]; // basically just public/exported properties
}

// wrapper for Python runtime object
export class Binding<T = unknown> {
  readonly id = crypto.randomUUID();
  name = $state("");

  proxyKey = $state<PyProxyKey<T> | undefined>();
  value?: T; // optional rich representation (eg. primitive)

  revision = $state(0);

  constructor(name: string) {
    this.name = name;
  }

  replaceProxy(key: PyProxyKey<T>) {
    const old = this.proxyKey;

    this.proxyKey = key;
    this.revision++;

    // if (old && old !== key) runtime.destroy(old);
  }

  clearProxy() {
    const old = this.proxyKey;

    this.proxyKey = undefined;

    // if (old) runtime.destroy(old);
  }
}

// represents a single script-output; fully (un)serializable to/from python
export class Studio {
  timeline: Timeline = $state({ features: [], index: 0 });
  globals: Binding[] = [];

  symbols: Map<string, Binding> = new Map(); // symbol lookup for dependency tracking;

  constructor() {
    $effect.root(() => {
      $effect(() => {
        for (let feature of this.timeline.features) {
          console.log("reconciling " + feature);

          let unparsed = ast.unparse({
            nodeType: "Module",
            body: feature.ast,
          });

          console.log(unparsed);
        }
      });
    });
  }
}

interface Timeline {
  features: Feature<any>[];
  index: number;
}

export let studio = new Studio();
