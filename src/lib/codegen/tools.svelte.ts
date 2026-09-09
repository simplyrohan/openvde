import { type LucideProps } from '@lucide/svelte';
import type { Component } from 'svelte';
import { z } from 'zod';
import type { StmtNode } from 'py-ast';
import { type CodeUnit, type LoadContext } from './codegen.svelte';
import { Binding } from '$lib/primitives.svelte';
import type { Model, ShallowEdge, ShallowFace } from '$lib/primitives.svelte';
import type { Expression } from './expressions.svelte';

type BaseField<
  K extends string = string,
  S extends z.ZodTypeAny = z.ZodTypeAny,
> = {
  key: K;
  label: string;
  schema: S;
  showIf?: (_values: Record<string, any>) => boolean; // eslint-disable-line @typescript-eslint/no-explicit-any
};

export type TextField<K extends string = string> = BaseField<K, z.ZodString> & {
  type: 'text';
  default?: string;
};

export type NumberField<K extends string = string> = BaseField<
  K,
  z.ZodNumber
> & {
  type: 'number';
  default?: number;
};

export type CheckboxField<K extends string = string> = BaseField<
  K,
  z.ZodBoolean | z.ZodNull
> & {
  type: 'checkbox';
  default?: boolean;
};

export type SelectField<
  K extends string = string,
  Opt extends readonly { label: string; value: string }[] = readonly {
    label: string;
    value: string;
  }[],
> = BaseField<K, z.ZodEnum<{ [V in Opt[number]['value']]: V }>> & {
  type: 'select';
  options: Opt;
  default?: Opt[number]['value'];
};

export type GroupField<
  K extends string = string,
  Fs extends readonly Field[] = readonly Field[],
> = BaseField<K, z.ZodTypeAny> & {
  type: 'group';
  fields: Fs;
};

export type FacesField<K extends string = string> = BaseField<
  K,
  z.ZodType<Expression<ShallowFace[]>>
> & {
  type: 'faces';
};

export type EdgesField<K extends string = string> = BaseField<
  K,
  z.ZodType<Expression<ShallowEdge[]>>
> & {
  type: 'edges';
};

export type ScriptField<K extends string = string> = BaseField<
  K,
  z.ZodString
> & {
  type: 'script';
  default?: string;
};

export type Field =
  | TextField
  | NumberField
  | CheckboxField
  | SelectField
  | GroupField<string, readonly Field[]>
  | FacesField
  | EdgesField
  | ScriptField;

// value type comes straight from the field's own zod schema
type FieldValue<F extends Field> =
  F extends GroupField<any, infer Fs> ? ValuesOf<Fs> : z.infer<F['schema']>;

export type ValuesOf<Fs extends readonly Field[]> = {
  [F in Fs[number] as F['key']]: FieldValue<F>;
};

// field factories
export function textField<const K extends string>(f: {
  key: K;
  label: string;
  default?: string;
  showIf?: (__values: Record<string, any>) => boolean; // eslint-disable-line @typescript-eslint/no-explicit-any
}): TextField<K> {
  return { ...f, type: 'text', schema: z.string() };
}

export function numberField<const K extends string>(f: {
  key: K;
  label: string;
  default?: number;
  showIf?: (__values: Record<string, any>) => boolean; // eslint-disable-line @typescript-eslint/no-explicit-any
}): NumberField<K> {
  return { ...f, type: 'number', schema: z.number() };
}

export function checkboxField<const K extends string>(f: {
  key: K;
  label: string;
  default?: boolean;
  showIf?: (__values: Record<string, any>) => boolean; // eslint-disable-line @typescript-eslint/no-explicit-any
}): CheckboxField<K> {
  return { ...f, type: 'checkbox', schema: z.boolean() };
}

export function selectField<
  const K extends string,
  const Opt extends readonly { label: string; value: string }[],
>(f: {
  key: K;
  label: string;
  options: Opt;
  default?: Opt[number]['value'];
  showIf?: (__values: Record<string, any>) => boolean; // eslint-disable-line @typescript-eslint/no-explicit-any
}): SelectField<K, Opt> {
  const values = f.options.map((o) => o.value) as [
    Opt[number]['value'],
    ...Opt[number]['value'][],
  ];
  return { ...f, type: 'select', schema: z.enum(values) };
}

export function groupField<
  const K extends string,
  const Fs extends readonly Field[],
>(f: {
  key: K;
  label: string;
  fields: Fs;
  showIf?: (__values: Record<string, any>) => boolean; // eslint-disable-line @typescript-eslint/no-explicit-any
}): GroupField<K, Fs> {
  const shape: Record<string, z.ZodTypeAny> = {};
  for (const sub of f.fields) shape[sub.key] = sub.schema;
  return { ...f, type: 'group', schema: z.object(shape) };
}

export function facesField<const K extends string>(f: {
  key: K;
  label: string;
  default?: Expression<ShallowFace[]>;
  showIf?: (__values: Record<string, any>) => boolean; // eslint-disable-line @typescript-eslint/no-explicit-any
}): FacesField<K> {
  return { ...f, type: 'faces', schema: z.custom<Expression<ShallowFace[]>>() };
}

export function edgesField<const K extends string>(f: {
  key: K;
  label: string;
  default?: Expression<ShallowEdge[]>;
  showIf?: (__values: Record<string, any>) => boolean; // eslint-disable-line @typescript-eslint/no-explicit-any
}): EdgesField<K> {
  return { ...f, type: 'edges', schema: z.custom<Expression<ShallowEdge[]>>() };
}

export function scriptField<const K extends string>(f: {
  key: K;
  label: string;
  default?: string;
  showIf?: (__values: Record<string, any>) => boolean; // eslint-disable-line @typescript-eslint/no-explicit-any
}): ScriptField<K> {
  return { ...f, type: 'script', schema: z.string() };
}

// helpers
export function valuesSchema<const Fs extends readonly Field[]>(fields: Fs) {
  const shape: Record<string, z.ZodTypeAny> = {};
  for (const f of fields) shape[f.key] = f.schema;
  return z.object(shape) as z.ZodObject<{
    [F in Fs[number] as F['key']]: F['schema'];
  }>;
}

export function defaultsFor<const Fs extends readonly Field[]>(
  fields: Fs,
): Partial<ValuesOf<Fs>> {
  const out: Record<string, unknown> = {};

  for (const f of fields) {
    if (f.type === 'group') {
      out[f.key] = defaultsFor(f.fields); // recurse — nested partial object
    } else if ('default' in f && f.default !== undefined) {
      out[f.key] = f.default;
    }
  }

  return out as Partial<ValuesOf<Fs>>;
}

// Implementations for tools
export interface ToolDefinition<Fs extends readonly Field[]> {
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
export class Feature<
  Fs extends readonly Field[] = readonly Field[],
> implements CodeUnit {
  id: string = crypto.randomUUID().replace(/-/g, '');
  fields: ValuesOf<Fs>;

  tool: ToolDefinition<Fs>;

  bindings: Binding<any>[] = [new Binding<Model>('model')]; // todos

  prevRevs: Record<string, number> = $state({}); // previous revision numbers of dependencies (binding id's)
  private prevAST?: StmtNode[] = undefined;

  dirty = true; // shouldn't need to be state i think

  state: 'idle' | 'regening' = $state('idle');

  constructor(tool: ToolDefinition<Fs>, fields: ValuesOf<Fs>) {
    this.tool = tool;
    this.fields = $state(fields);
  }

  toAst() {
    const ast = this.tool.toAst(this.fields, this.bindings);
    if (!this.dirty) {
      console.log('marking dirty due to ast change');
      this.dirty = this.prevAST != ast;
    }
    this.prevAST = ast;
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
    fields: Partial<ValuesOf<Fs>>,
  ) {
    this.fields = $state(fields);
  }

  // Safe way to turn partial into full field set
  validateDraftContext(): Feature<Fs> | false {
    const result = valuesSchema(this.tool.fields).safeParse(this.fields);

    if (result.success) {
      return new Feature(this.tool, result.data as ValuesOf<Fs>);
    }
    return false;
  }
}

export function defineTool<const Fs extends readonly Field[]>(
  tool: ToolDefinition<Fs>,
): ToolDefinition<Fs> {
  return tool;
}
