import { type LucideProps } from '@lucide/svelte';
import type { Component } from 'svelte';
import type { StmtNode } from 'py-ast';
import { type LoadContext } from './codegen.svelte';
import { Binding } from '$lib/primitives.svelte';
// import { defaultsFor, valuesSchema, type Field, type ValuesOf } from './fields';
import type { Field, ValuesOf } from './fields';

export abstract class Tool<
  Fs extends readonly Field<any>[] = readonly Field<any>[],
> {
  abstract icon: Component<LucideProps>;
  abstract toolName: string;

  // static fs: Fs;

  id: string = crypto.randomUUID().replace(/-/g, '');
  fields: ValuesOf<Fs>;

  prevRevs: Record<string, number> = $state({}); // previous revision numbers of dependencies (binding id's)
  prevAST?: StmtNode[] = undefined;

  dirty = true; // shouldn't need to be state i think

  state: 'idle' | 'regening' = $state('idle');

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

  // abstract static fromAst(): Tool;

  async destroy() {
    for (const binding of this.bindings) {
      await binding.clearProxy();
    }
    // TODO: remove from studio and symbol table
  }
}

export class DraftFeature<T extends Tool> {
  // tool: ToolDefinition<Fs>;
  fields: Partial<T['fields']>;

  constructor(
    public tool: new (
      fields: T['fields'],
      bindings: Binding<any>[],
    ) => T,
    public bindings?: Binding<any>[],
  ) {
    // this.fields = $state(defaultsFor(tool.fields));
    this.fields = $state({});
  }

  // Safe way to turn partial into full field set
  validateDraftContext(): T | false {
    console.log(this.bindings);
    if (!this.bindings) return false;

    // const result = valuesSchema(this.tool.fields).safeParse(this.fields);

    // if (result.success) {
    // todo: field validation
    return new this.tool(this.fields, this.bindings);
    // }
    // return false;
  }
}
