import { parse, unparse, walk } from 'py-ast';
import type { Module } from 'py-ast';
import { Tool } from './tools.svelte';
import { runSnippet } from '$lib/exec-bd';
import { type ShallowModel } from '$lib/primitives.svelte';
import { Box } from './tools/box';
import { Binding, type ShallowBinding } from '../primitives.svelte';
import { Extrude } from './tools/extrude';
import { Fillet } from './tools/fillet';
// import type { Field } from './fields';

// when reserializing a studio, this context is used to get existing UI models from variable names
export interface LoadContext {
  symbols: Record<string, ShallowModel>;
}

export interface StudioStatus {
  state: 'regening' | 'idle';
  currentFeature?: Tool<any>;
}

// represents a single script-output; fully (un)serializable to/from python
export class Studio {
  id: string = crypto.randomUUID().replace(/-/g, '');
  timeline: Timeline = $state({ items: [], index: undefined });
  globals = $state(['XY', 'XZ', 'YZ'].map((name) => new Binding(name, true)));
  readonly ready: Promise<void>;

  loadingStatus: StudioStatus = $state({
    state: 'idle',
  });

  fileHandle: FileSystemFileHandle;
  projectName: string;

  bindings: Binding<any>[] = $derived(
    this.getBindings(this.timeline.index ?? this.timeline.items.length),
  ); // reacts to change in index or change in features

  constructor(file: FileSystemFileHandle) {
    this.ready = this.initializeGlobals();
    this.fileHandle = $state(file);
    this.projectName = $derived(this.fileHandle.name.replace(/\.py$/, ''));
  }

  private async initializeGlobals() {
    const snippet = [
      'import build123d',
      ...this.globals.map(
        (binding) =>
          `_objects__${binding.id} = build123d.Plane.${binding.name}`,
      ),
    ].join('\n');
    const proxies = await runSnippet(
      snippet,
      [],
      this.globals.map((b) => b.getShallow()),
    );
    await Promise.all(
      this.globals.map((binding) => binding.replaceProxy(proxies[binding.id])),
    );
  }

  exportStudio(): string {
    let script = `import build123d`;
    for (const binding of this.globals) {
      script += `\n${binding.name} = build123d.Plane.${binding.name}`;
    }
    for (const feature of this.timeline.items) {
      script += '\n\n';

      script += this.exportFeature(feature);
    }

    return script;
  }

  public async regenFeatures() {
    await this.ready;
    for (const feature of this.timeline.items) {
      await this.regenFeature(feature);
    }

    const writable = await this.fileHandle.createWritable();
    await writable.write(this.exportStudio());
    await writable.close();
  }

  private async regenFeature(feature: Tool<any>) {
    this.loadingStatus.state = 'regening';
    this.loadingStatus.currentFeature = feature;

    // console.log(`checking if ${feature.toolName} needs regeneration`);

    const featureAST = feature.toAst();
    const mod = {
      nodeType: 'Module',
      body: featureAST,
    } as Module;

    const featureIndex = this.timeline?.items.indexOf(feature);
    // console.log('feature ind', featureIndex);
    const dependencySymbolTable = [...this.getBindings(featureIndex)];
    // console.log('deps table', dependencySymbolTable);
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

    // console.log('deps:', deps);

    if (!feature.bindings[0].proxyKey) {
      feature.dirty = true;
    }

    if (!feature.dirty) {
      console.log(
        `skipping feature ${feature.toolName} because it hasn't been marked dirty`,
      );
      this.loadingStatus.state = 'idle';

      return;
    }

    console.log(
      `regenerating feature ${feature.toolName} because it has been marked dirty`,
    );
    feature.state = 'regening';

    try {
      const unparsed = unparse(mod);

      const untracked = feature.bindings.map((b) => {
        return b.getShallow() as Binding;
      });

      const binds = await runSnippet(unparsed, deps, untracked);

      await feature.bindings[0].replaceProxy(binds[feature.bindings[0].id]);
    } finally {
      feature.dirty = false;
      this.loadingStatus.state = 'idle';
      feature.state = 'idle';
    }
  }

  private exportFeature(feature: Tool<any>) {
    // if (feature == 'Script') {
    //   return ''; // skip
    // }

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
      symbols: Object.fromEntries(
        studio.globals.map((binding) => [binding.name, { binding }]),
      ),
    };

    for (const node of walk(ast)) {
      if (node.nodeType == 'Assign') {
        if (node.value.nodeType == 'BinOp') {
          if (
            node.value.right.nodeType == 'Call' &&
            node.value.right.func.nodeType == 'Name'
          ) {
            if (node.value.right.func.id == 'extrude') {
              const extrude = Extrude.fromAst([node], ctx);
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
            studio.timeline.items.push(Fillet.fromAst([node], ctx));
          } else if (node.value.func.id == 'Box') {
            const box = Box.fromAst([node], ctx);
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
        [
          ...this.timeline.items
            .slice(0, timelineIndex)
            .flatMap((f) => f.bindings),
          ...this.globals,
        ].map((binding) => [binding.name, binding]),
      ),
    );
  }
}

interface Timeline {
  items: Tool<any>[];
  index?: number;
}
