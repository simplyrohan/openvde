import { type LucideProps } from '@lucide/svelte';
import type { Component } from 'svelte';
import type { StmtNode } from 'py-ast';
import { type LoadContext } from './codegen.svelte';
import { Binding } from '$lib/primitives.svelte';
// import { defaultsFor, valuesSchema, type Field, type ValuesOf } from './fields';
import type { Field, ValuesOf } from './fields';

// Implementations for tools
export interface ToolDefinition<Fs extends readonly Field<any>[]> {
  readonly toolName: string;
  readonly icon: Component<LucideProps>;

  readonly fields: Fs;

  // serialize
  toAst(
    values: ValuesOf<Fs>,
    bindings: readonly Binding<any>[],
    // ctx: AstContext,
  ): readonly StmtNode[];

  // unserialize
  fromAst(ast: readonly StmtNode[], ctx: LoadContext): Feature<Fs> | undefined;
}

// Instance of a tool
export class Feature<Fs extends readonly Field<any>[] = readonly Field<any>[]> {
  id: string = crypto.randomUUID().replace(/-/g, '');
  fields: ValuesOf<Fs>;

  tool: ToolDefinition<Fs>;

  prevRevs: Record<string, number> = $state({}); // previous revision numbers of dependencies (binding id's)
  prevAST?: StmtNode[] = undefined;

  dirty = true; // shouldn't need to be state i think

  state: 'idle' | 'regening' = $state('idle');

  constructor(
    tool: ToolDefinition<Fs>,
    fields: ValuesOf<Fs>,
    public bindings: Binding<any>[],
  ) {
    this.tool = tool;
    this.fields = $state(fields);
  }

  toAst() {
    const ast = this.tool.toAst(this.fields, this.bindings);
    if (!this.dirty) {
      console.log('marking dirty due to ast change');
      this.dirty = this.prevAST != ast;
    }
    this.prevAST = [...ast];
    return ast;
  }

  async destroy() {
    for (const binding of this.bindings) {
      await binding.clearProxy();
    }
    // TODO: remove from studio and symbol table
  }
}

export class DraftFeature<Fs extends readonly Field<any>[] = readonly Field<any>[]> {
  // tool: ToolDefinition<Fs>;
  fields: Partial<ValuesOf<Fs>>;

  constructor(
    public tool: ToolDefinition<Fs>,
    public bindings?: Binding<any>[],
  ) {
    // this.fields = $state(defaultsFor(tool.fields));
    this.fields = $state({})
  }

  // Safe way to turn partial into full field set
  validateDraftContext(): Feature<Fs> | false {
    console.log(this.bindings);
    if (!this.bindings) return false;

    // const result = valuesSchema(this.tool.fields).safeParse(this.fields);


    // if (result.success) {
    // todo: field validation
    return new Feature(this.tool, this.fields, this.bindings);
    // }
    return false;
  }
}

export function defineTool<const Fs extends readonly Field[]>(
  tool: ToolDefinition<Fs>,
): ToolDefinition<Fs> {
  return tool;
}
