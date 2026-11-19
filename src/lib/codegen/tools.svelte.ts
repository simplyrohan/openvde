import { type LucideProps } from '@lucide/svelte';
import type { Component } from 'svelte';
import type { StmtNode } from 'py-ast';
import { type LoadContext } from './codegen.svelte';
import { Binding } from '$lib/primitives.svelte';
import type { Model } from '$lib/primitives.svelte';
// import { defaultsFor, valuesSchema, type Field, type ValuesOf } from './fields';
import { type Expression } from './expressions.svelte';

// Implementations for tools
export interface ToolDefinition<Fs extends readonly Expression<any>[]> {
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
export class Feature<Fs extends readonly Field[] = readonly Field[]> {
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

export class DraftFeature<Fs extends readonly Field[] = readonly Field[]> {
  // tool: ToolDefinition<Fs>;
  fields: Partial<ValuesOf<Fs>>;

  constructor(
    public tool: ToolDefinition<Fs>,
    public bindings?: Binding<any>[],
  ) {
    this.fields = $state(defaultsFor(tool.fields));
  }

  // Safe way to turn partial into full field set
  validateDraftContext(): Feature<Fs> | false {
    console.log(this.bindings);
    if (!this.bindings) return false;

    const result = valuesSchema(this.tool.fields).safeParse(this.fields);

    if (result.success) {
      return new Feature(this.tool, result.data as ValuesOf<Fs>, this.bindings);
    }
    return false;
  }
}

export function defineTool<const Fs extends readonly Field[]>(
  tool: ToolDefinition<Fs>,
): ToolDefinition<Fs> {
  return tool;
}
