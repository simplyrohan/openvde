import { ast, parse, unparse, walk } from 'py-ast';
import type { ExprNode, Module } from 'py-ast';
import type { PyProxyKey } from './python.types';
import { Feature, type Field } from './tools.svelte';
import { runSnippet } from '$lib/pyodide';
import { Model } from '$lib/primitives.svelte';
import { destroyProxy } from '$lib/exec-bd';
import { extrudeTool } from './tools/extrude';
import { filletTool } from './tools/fillet';
import { boxTool } from './tools/box';

// CodeUnit is any python code snippet
// This is for concrete already generated objects (eg. output of feature)
export interface CodeUnit {
  // readonly id: string;
  // readonly ast: readonly ast.StmtNode[];
  // readonly bindings: readonly Binding<any>[]; // basically just public/exported properties
}

// Static binding for AST generation
export interface ShallowBinding<T = unknown> {
  id: string;
  name: string;
  proxyKey?: PyProxyKey<T>;
  revision: number;
}

// wrapper for Python runtime object
export class Binding<T = unknown> {
  readonly id = crypto.randomUUID().replace(/-/g, ''); // python-safe uuid
  name = $state('');

  proxyKey = $state<PyProxyKey<T> | undefined>();
  value?: T; // optional rich representation (eg. primitive)

  revision = $state(0);

  constructor(name: string) {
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

  toJSON() {
    return {
      id: this.id,
      proxyKey: this.proxyKey,
      name: this.name,
    };
  }
}

export function getShallowBinding(binding: Binding): ShallowBinding {
  return {
    id: binding.id,
    name: binding.name,
    proxyKey: binding.proxyKey,
    revision: binding.revision,
  };
}

export function getBindingAST(binding: Binding | ShallowBinding): ExprNode {
  // will get swapped out for actual name when exporting
  // this is for dynamic execution
  // return ast.Subscript(ast.Name('_objects'), ast.Constant(binding.id));
  return ast.Name(`_objects__${binding.id}`);
}

export interface StudioStatus {
  state: 'regening' | 'idle';
  currentFeature?: Feature<any>;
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

  symbol: Record<string, Binding<any>> ={};

  model: Model = new Model();

  callback?: () => void;

  loadingStatus: StudioStatus = $state({
    state: 'idle',
  });

  constructor() {
    $effect.root(() => {
      $effect(() => {
        console.log("repopulating symbols");
        for (const feature of this.timeline.items) {
          // should probably go into the feature itself; also i dont think this is dependanct on the actual binding state it should be
          for (const binding of feature.bindings) {
            console.log(`binding ${binding.id} is being populated as ${binding.name}`);
            this.symbol[binding.id] = binding.toJSON() as Binding;
          }

          // TODO: check if it needs changes based on deps
          this.regenFeature(feature);
        }
      });
    });
  }

  exportStudio(): string {
    let script = `import build123d
`;
    for (const feature of this.timeline.items) {
      const s = this.exportFeature(feature);

      script += s + '\n\n';
    }

    return script;
  }

  private regenFeature<T extends readonly Field[]>(feature: Feature<T>) {
    this.loadingStatus.state = 'regening';
    this.loadingStatus.currentFeature = feature;

    console.log(`checking if ${feature.tool.toolName} needs regeneration`);

    const featureAST = feature.toAst();
    const mod = {
      nodeType: 'Module',
      body: featureAST,
    } as Module;

    const deps: Binding[] = [];
    // this whole dep walking could be cached into the feature itself
    for (const node of walk(mod)) {
      if (node.nodeType == 'Name') {
        const prefix = '_objects__';
        if (!node.id.startsWith(prefix)) {
          continue; // assuming to be be an internal name
        }
        const bindingID = node.id.slice(prefix.length);

        const sym = this.symbol[bindingID];
        if (sym) {
          if (
            deps.includes(sym) ||
            feature.bindings.some((binding) => binding.id == sym.id)
          ) {
            console.log(
              `binding ${sym.name} is an export or is already in deps`,
            );
            continue;
          }

          if (
            !feature.prevRevs[bindingID] ||
            feature.prevRevs[bindingID] != sym.revision
          ) {
            console.log(
              'making as dirty due to',
              sym.name,
              !feature.prevRevs[bindingID]
                ? 'not being in previous revisions'
                : 'being stale',
            );
            feature.dirty = true;
            feature.prevRevs[bindingID] = sym.revision;
          }

          deps.push(sym);
        } else {
          console.warn(`couldnt find symbol for ${node.id}`);
        }
      }
    }

    console.log('deps:', deps);

    if (!feature.bindings[0].proxyKey) {
      console.log(`feature hasn't been generated yet`);
      feature.dirty = true;
    }

    if (!feature.dirty) {
      console.log(
        `skipping feature ${feature.tool.toolName} because it hasn't been marked dirty`,
      );
      this.loadingStatus.state = 'idle';

      return;
    }

    feature.state = 'regening';

    const unparsed = unparse(mod);
    console.log('unparsed feature code:', unparsed);

    const untracked = feature.bindings.map((b) => {
      return b.toJSON() as Binding;
    });

    runSnippet(unparsed, deps, untracked)
      .then(async (binds) => {
        // this.model.binding = new Binding('model'); // idk
        // console.log('snipper just made new model binding', this.model.binding.id)

        // await this.model.binding.replaceProxy(binds[feature.bindings[0].id]); // assume first binding is export model

        // this.symbol[this.model.binding.id] =
        //   this.model.binding.toJSON() as Binding; // note that we don't remove the old model symbol; this feature depends on it

        await feature.bindings[0].replaceProxy(binds[feature.bindings[0].id]);
        this.model.binding = feature.bindings[0];

        console.log('replaced proxy');
        if (this.callback) this.callback();

        feature.dirty = false;
        this.loadingStatus.state = 'idle';
        feature.state = 'idle';
      })
      .catch((e) => {
        this.loadingStatus.state = 'idle';
        feature.state = 'idle';
        throw e;
      });
  }

  private exportFeature(feature: Feature<any>) {
    if (feature.tool.toolName == 'Script') {
      return ''; // skip
    }

    const featureAST = feature.toAst();
    const mod = {
      nodeType: 'Module',
      body: featureAST,
    } as Module;

    for (const node of walk(mod)) {
      if (node.nodeType == 'Name') {
        const prefix = '_objects__';
        if (!node.id.startsWith(prefix)) {
          continue; // assuming to be be an internal name
        }
        const bindingID = node.id.slice(prefix.length);

        const sym = this.symbol[bindingID];
        if (sym) {
          node.id = sym.name;
        }
        else {
          console.warn('no symbol for binding', bindingID);
        }
      }
    }

    const unparsed = unparse(mod);

    return unparsed;
  }

  fromCode(script: string) {
    const ast = parse(script);

    this.timeline.items = [];

    console.log('ast', ast);

    for (const node of walk(ast)) {
      // console.log(node);

      if (node.nodeType == 'Assign') {
        if (
          node.value.nodeType == 'Call' &&
          node.value.func.nodeType == 'Name'
        ) {
          if (node.value.func.id == 'extrude') {
            const extrude = extrudeTool.fromAst([node]);
            if (!extrude) {
              throw new Error('failed to generate extrude');
            }
            this.timeline.items.push(extrude);
          }
          else if (node.value.func.id == 'fillet') {
            const fillet = filletTool.fromAst([node]);
            if (!fillet) {
              throw new Error('failed to generate fillet');
            }
            this.timeline.items.push(fillet);
          }
          else if (node.value.func.id == 'Box') {
            const box = boxTool.fromAst([node]);
            if (!box) {
              throw new Error('failed to generate box');
            }
            this.timeline.items.push(box);
          }
          else {
            console.warn("unknown function", node.value.func.id)
          }
        }
      }
    }
    // return studio;
  }
}

interface Timeline {
  items: Feature<any>[];
  index: number;
}

export const studio = new Studio();
