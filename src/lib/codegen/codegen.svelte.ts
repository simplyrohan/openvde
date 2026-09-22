import { parse, unparse, walk } from 'py-ast';
import type { Module } from 'py-ast';
import { Feature } from './tools.svelte';
import { runSnippet } from '$lib/exec-bd';
import { Model, Primitive, type ShallowModel } from '$lib/primitives.svelte';
import { extrudeTool } from './tools/extrude';
import { filletTool } from './tools/fillet';
import { boxTool } from './tools/box';
import { Binding, type ShallowBinding } from '../primitives.svelte';
import type { Field } from './fields';

// when reserializing a studio, this context is used to get existing UI models from variable names
export interface LoadContext {
  symbols: Record<string, ShallowModel>;
}

export interface StudioStatus {
  state: 'regening' | 'idle';
  currentFeature?: Feature<any>;
}

// represents a single script-output; fully (un)serializable to/from python
export class Studio {
  id: string = crypto.randomUUID().replace(/-/g, '');
  timeline: Timeline = $state({ items: [], index: undefined });
  globals: Binding[] = [];

  // model: Model = new Model();

  // converts binding to primitive; depends on three.js and i dont want to add that to this file
  callback?: (binding: Binding<any>) => Promise<Primitive<any>>;

  loadingStatus: StudioStatus = $state({
    state: 'idle',
  });

  fileHandle: FileSystemFileHandle;
  projectName: string;

  bindings: Binding<any>[] = $derived(
    this.getBindings(this.timeline.index),
  ); // reacts to change in index or change in features

  entities: Promise<(Primitive<any> | undefined)[]> = $derived(
    this.callback
      ? Promise.all(this.bindings.map((b) => b.proxyKey ? this.callback!(b) : undefined))
      : Promise.resolve([])
  );


  constructor(file: FileSystemFileHandle) {
    this.fileHandle = $state(file);
    this.projectName = $derived(this.fileHandle.name.replace(/\.py$/, ''));
    $effect.root(() => {
      $effect(() => {
        console.log('update', this.bindings);
      });
    });
  }

  exportStudio(): string {
    let script = `import build123d`;
    for (const feature of this.timeline.items) {
      script += '\n\n';

      script += this.exportFeature(feature);
    }

    return script;
  }

  public async regenFeatures() {
    for (const feature of this.timeline.items) {
      await this.regenFeature(feature);
    }

    const writable = await this.fileHandle.createWritable();
    await writable.write(this.exportStudio());
    await writable.close();
  }

  private async regenFeature<T extends readonly Field[]>(feature: Feature<T>) {
    this.loadingStatus.state = 'regening';
    this.loadingStatus.currentFeature = feature;

    console.log(`checking if ${feature.tool.toolName} needs regeneration`);

    const featureAST = feature.toAst();
    const mod = {
      nodeType: 'Module',
      body: featureAST,
    } as Module;

    const featureIndex = this.timeline?.items.indexOf(feature);
    console.log('feature ind', featureIndex);
    const dependencySymbolTable = [...this.getBindings(featureIndex)];
    console.log('deps table', dependencySymbolTable);
    const deps: ShallowBinding[] = [];
    // this whole dep walking could be cached into the feature itself
    //
    for (const node of walk(mod)) {
      if (node.nodeType == 'Name') {
        const prefix = '_objects__';
        if (!node.id.startsWith(prefix)) {
          continue; // assuming to be be an internal name
        }
        const bindingID = node.id.slice(prefix.length);

        if (feature.bindings.find((binding) => binding.id == bindingID))
          continue; // export of feature, disregard

        const sym = dependencySymbolTable.find(
          (binding) => binding.id == bindingID,
        );
        if (sym) {
          if (deps.includes(sym)) continue; // `binding ${sym.name} is is already in deps`,

          if (
            !feature.prevRevs[bindingID] ||
            feature.prevRevs[bindingID] != sym.revision
          ) {
            // 'making as dirty due to',
            // sym.name,
            // !feature.prevRevs[bindingID]
            //   ? 'not being in previous revisions'
            //   : 'being stale',
            feature.dirty = true;
            feature.prevRevs[bindingID] = sym.revision;
          }

          deps.push(sym.getShallow());
        } else {
          console.warn(`couldnt find dependency symbol for ${node.id}`);
        }
      }
    }

    console.log('deps:', deps);

    if (!feature.bindings[0].proxyKey) {
      feature.dirty = true;
    }

    if (!feature.dirty) {
      console.log(
        `skipping feature ${feature.tool.toolName} because it hasn't been marked dirty`,
      );
      this.loadingStatus.state = 'idle';

      return;
    }

    console.log(
      `regenerating feature ${feature.tool.toolName} because it has been marked dirty`,
    );
    feature.state = 'regening';

    try {
      const unparsed = unparse(mod);

      const untracked = feature.bindings.map((b) => {
        return b.getShallow() as Binding;
      });

      const binds = await runSnippet(unparsed, deps, untracked);

      await feature.bindings[0].replaceProxy(binds[feature.bindings[0].id]);
      // this.model.binding = feature.bindings[0];
      // if (this.callback) await this.callback();
    } finally {
      feature.dirty = false;
      this.loadingStatus.state = 'idle';
      feature.state = 'idle';
    }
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
    const symbolTable = [
      ...this.getBindings(this.timeline?.items.indexOf(feature)),
      ...this.getBindings(this.timeline?.items.indexOf(feature) + 1),
    ];
    for (const node of walk(mod)) {
      if (node.nodeType == 'Name') {
        const prefix = '_objects__';
        if (!node.id.startsWith(prefix)) {
          continue; // assuming to be be an internal name
        }
        const bindingID = node.id.slice(prefix.length);

        const sym = symbolTable.find((binding) => binding.id == bindingID);
        if (sym) {
          node.id = sym.name;
        } else {
          console.warn('no symbol for binding', bindingID);
        }
      }
    }

    const unparsed = unparse(mod);

    return unparsed;
  }

  /**
   * Overwrites this studio's timeline with the parsed code.
   * @param script
   */
  static fromCode(script: string, file: FileSystemFileHandle): Studio {
    // let ; // maybe this should be more robust

    const ast = parse(script);

    const studio = new Studio(file);
    studio.timeline.items = [];

    const ctx: LoadContext = {
      symbols: {},
    };

    for (const node of walk(ast)) {
      if (node.nodeType == 'Assign') {
        if (node.value.nodeType == 'BinOp') {
          if (
            node.value.right.nodeType == 'Call' &&
            node.value.right.func.nodeType == 'Name'
          ) {
            if (node.value.right.func.id == 'extrude') {
              //
              const extrude = extrudeTool.fromAst([node], ctx);
              if (!extrude) {
                throw new Error('failed to generate extrude');
              }
              studio.timeline.items.push(extrude);
            } else {
              throw new Error('unknown function (binop)');
            }
          }
        } else if (
          node.value.nodeType == 'Call' &&
          node.value.func.nodeType == 'Name'
        ) {
          if (node.value.func.id == 'fillet') {
            const fillet = filletTool.fromAst([node], ctx);
            if (!fillet) {
              throw new Error('failed to generate fillet');
            }
            studio.timeline.items.push(fillet);
          } else if (node.value.func.id == 'Box') {
            const box = boxTool.fromAst([node], ctx);
            if (!box) {
              throw new Error('failed to generate box');
            }
            studio.timeline.items.push(box);
          } else {
            console.warn('unknown function', node.value.func.id);
          }
        }
      }
    }

    // todo: some sort of sanity check here to make sure parsed ast is the same as generated ast of this Studio
    return studio;
  }

  /**
   * Gets flattened (no duplicate names) list of bindings exported by features
   */
  getBindings(timelineIndex?: number) {
    // Object.values(Object.fromEntries( ensures that when two bindings have the same name, the later one overwrites (scoping)
    return Object.values(
      Object.fromEntries(
        this.timeline.items
          .slice(0, timelineIndex)
          .flatMap((f) => f.bindings.map((b) => [b.name, b])),
      ),
    );
  }
}

interface Timeline {
  items: Feature<any>[];
  index?: number;
}
