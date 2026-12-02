import { type LucideProps } from '@lucide/svelte';
import type { Component } from 'svelte';
import type { StmtNode } from 'py-ast';
import type { LoadContext } from './codegen.svelte';
import { Binding } from '$lib/primitives.svelte';
// import { defaultsFor, valuesSchema, type Field, type ValuesOf } from './fields';
import type { Field, ValuesOf } from './fields';

export abstract class Tool<
  Fs extends readonly Field<any>[] = readonly Field<any>[],
> {
  static icon: Component<LucideProps>;
  static toolName: string;

  static fs: readonly Field<any>[];

  id: string = crypto.randomUUID().replace(/-/g, '');
  fields: ValuesOf<Fs>;

  prevRevs: Record<string, number> = $state({}); // previous revision numbers of dependencies (binding id's)
  prevAST?: StmtNode[] = undefined;

  dirty = true; // shouldn't need to be state i think

  state: 'idle' | 'regening' = $state('idle');

  get icon() {
    return (this.constructor as typeof Tool).icon;
  }

  get toolName() {
    return (this.constructor as typeof Tool).toolName;
  }

  constructor(
    fields: ValuesOf<Fs>,
    public bindings: Binding<any>[],
  ) {
    this.fields = $state(fields);
  }

  abstract toAst(): StmtNode[];
  // {
  //     const ast = this.tool.toAst(this.fields, this.bindings);
  //     if (!this.dirty) {
  //       console.log('marking dirty due to ast change');
  //       this.dirty = this.prevAST != ast;
  //     }
  //     this.prevAST = [...ast];
  //     return ast;
  //   }
  //

  async destroy() {
    for (const binding of this.bindings) {
      await binding.clearProxy();
    }
    // TODO: remove from studio and symbol table
  }
}

// feels very jank but oh well
export type ToolConstructor<T extends Tool<any> = Tool<any>> = {
  new (fields: T['fields'], bindings: Binding<any>[]): T;
  fromAst(ast: readonly StmtNode[], ctx: LoadContext): T;
} & Pick<typeof Tool, keyof typeof Tool>;

export class DraftFeature<T extends Tool> {
  // tool: ToolDefinition<Fs>;
  fields: Partial<T['fields']>;

  constructor(
    public tool: ToolConstructor<T>,
    public bindings?: Binding<any>[],
  ) {
    // this.fields = $state(defaultsFor(tool.fields));
    this.fields = $state(
      Object.fromEntries(
        tool.fs.map((f) => [
          f.key,
          f.defaultValue ? f.defaultValue() : undefined,
        ]),
      ) as Partial<T['fields']>, // object.fromEntries loses keys type
    );
  }

  // Safe way to turn partial into full field set
  validateDraftContext(): T | false {
    // console.log(this.bindings);
    if (!this.bindings) return false;

    for (let [k, v] of Object.entries(this.fields)) {
      let field = this.tool.fs.find((f) => f.key == k);

      if (!field) return false; // invalid key

      if (field.validate(v) != true) return false;
    }

    return new this.tool(this.fields, this.bindings);
  }
}
