import * as ast from 'py-ast';
import type { Module } from 'py-ast';
import type { PyProxyKey } from './python.types';
import type { Feature } from './tools.svelte';
import { NodeError } from 'three/webgpu';
import { runSnippet } from '$lib/pyodide';
import { SvelteMap } from 'svelte/reactivity';
import { proxy } from 'comlink';
import { v } from 'svelte-highlight/languages';
import { Model } from '$lib/primitives.svelte';

// CodeUnit is any python code snippet
// This is for concrete already generated objects (eg. output of feature)
export interface CodeUnit {
  // readonly id: string;
  // readonly ast: readonly ast.StmtNode[];
  // readonly bindings: readonly Binding<any>[]; // basically just public/exported properties
}

// wrapper for Python runtime object
export class Binding<T = unknown> {
  readonly id = crypto.randomUUID();
  name = $state('');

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

  toJSON() {
    return {
      id: this.id,
      proxyKey: this.proxyKey,
      name: this.name,
    };
  }
}

// represents a single script-output; fully (un)serializable to/from python
export class Studio {
  timeline: Timeline = $state({ items: [], index: 0 });
  globals: Binding[] = [];

  // symbol = $derived.by(() => {
  //   let map = new SvelteMap<string, Binding<any>>();

  //   for (const unit of this.timeline.items) {
  //     for (const binding of unit.bindings) {
  //       map.set(binding.name, binding);
  //     }
  //   }
  //   return map;
  // }); // symbol lookup for dependency tracking;

  symbol: Record<string, Binding<any>> = {};

  model: Model = new Model();

  callback: any;

  constructor() {
    $effect.root(() => {
      $effect(() => {
        for (const unit of this.timeline.items) {
          console.log('timeline update');
          for (const binding of unit.bindings) {
            // console.log(binding.name, binding.toJSON());
            this.symbol[binding.name] = binding.toJSON() as Binding;
          }
        }
      });

      $effect(() => {
        for (let feature of this.timeline.items) {
          console.log('regening ' + feature.tool.toolName);

          let featureAST = feature.toAst();
          let mod = {
            nodeType: 'Module',
            body: featureAST,
          } as Module;

          let deps: Binding[] = [];

          for (let node of ast.walk(mod)) {
            if (node.nodeType == 'Name') {
              let sym = this.symbol[node.id];
              if (sym) {
                if (deps.includes(sym)) {
                  continue;
                }

                if (feature.bindings.includes(sym)) {
                  // export of the feature
                  continue;
                }
                deps.push(sym);
              } else {
                console.warn(`couldnt find symbol for ${node.id}`);
              }
            }
          }

          console.log('deps:', deps);

          let unparsed = ast.unparse(mod);
          console.log('unparsed', unparsed);

          let untracked = feature.bindings.map((b) => {
            return b.toJSON() as Binding;
          });

          runSnippet(unparsed, deps, untracked).then((binds) => {
            this.model.binding = new Binding('_model'); // idk
            this.model.binding!.replaceProxy(binds[feature.bindings[0].id]);  // assume first binding is export model
            this.symbol['_model'] = this.model.binding!.toJSON() as Binding;
            console.log('replaced proxy');
            this.callback();
          });
        }
      });
    });
  }
}

interface Timeline {
  items: Feature<any>[];
  index: number;
}

export let studio = new Studio();
