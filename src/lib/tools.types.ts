import { type LucideProps } from "@lucide/svelte";
import type { Component } from "svelte";
import { z } from "zod";
import type { Generatable, Selector } from "./generation.types";
import type { Face, Primitive } from "./primitives.types";
import type { PyFeatureResult } from "./mesh.types";

type BaseField<S extends z.ZodTypeAny = z.ZodTypeAny> = {
  key: string;
  label: string;
  schema: S;
  showIf?: (values: any) => boolean;
};

export type TextField = BaseField<z.ZodString> & {
  type: "text";
  default?: string;
};
export type NumberField = BaseField<z.ZodNumber> & {
  type: "number";
  default?: number;
};
export type CheckboxField = BaseField<z.ZodBoolean | z.ZodNull> & {
  type: "checkbox";
  default?: boolean;
};

export type SelectField<
  Opt extends readonly { label: string; value: string }[] = readonly {
    label: string;
    value: string;
  }[],
> = BaseField<z.ZodEnum<{ [K in Opt[number]["value"]]: K }>> & {
  type: "select";
  options: Opt;
  default?: Opt[number]["value"];
};

export type GroupField<Fs extends readonly Field[] = readonly Field[]> =
  BaseField<z.ZodTypeAny> & {
    type: "group";
    fields: Fs;
  };

export type FacesField = BaseField<z.ZodType<Selector<Face[]>>> & {
  type: "faces";
};

export type Field =
  | TextField
  | NumberField
  | CheckboxField
  | SelectField
  | GroupField<readonly Field[]>
  | FacesField;

// value type comes straight from the field's own zod schema
type FieldValue<F extends Field> =
  F extends GroupField<infer Fs> ? ValuesOf<Fs> : z.infer<F["schema"]>;

export type ValuesOf<Fs extends readonly Field[]> = {
  [F in Fs[number] as F["key"]]: FieldValue<F>;
};

// field factories

export function textField(f: {
  key: string;
  label: string;
  default?: string;
  showIf?: (values: any) => boolean;
}): TextField {
  return { ...f, type: "text", schema: z.string() };
}

export function numberField(f: {
  key: string;
  label: string;
  default?: number;
  showIf?: (values: any) => boolean;
}): NumberField {
  return { ...f, type: "number", schema: z.number() };
}

export function checkboxField(f: {
  key: string;
  label: string;
  default?: boolean;
  showIf?: (values: any) => boolean;
}): CheckboxField {
  return { ...f, type: "checkbox", schema: z.boolean() };
}

export function selectField<
  const Opt extends readonly { label: string; value: string }[],
>(f: {
  key: string;
  label: string;
  options: Opt;
  default?: Opt[number]["value"];
  showIf?: (values: any) => boolean;
}): SelectField<Opt> {
  const values = f.options.map((o) => o.value) as [
    Opt[number]["value"],
    ...Opt[number]["value"][],
  ];
  return { ...f, type: "select", schema: z.enum(values) as any };
}

export function groupField<const Fs extends readonly Field[]>(f: {
  key: string;
  label: string;
  fields: Fs;
  showIf?: (values: any) => boolean;
}): GroupField<Fs> {
  const shape: Record<string, z.ZodTypeAny> = {};
  for (const sub of f.fields) shape[sub.key] = sub.schema;

  return {
    ...f,
    type: "group",
    schema: z.object(shape),
  };
}

export function facesField(f: {
  key: string;
  label: string;
  default?: Selector<Face[]>;
  showIf?: (values: any) => boolean;
}): FacesField {
  return {
    ...f,
    type: "faces",
    schema: z.custom<Selector<Face[]>>(),
  };
}

// helpers
export function valuesSchema<const Fs extends readonly Field[]>(fields: Fs) {
  const shape: Record<string, z.ZodTypeAny> = {};
  for (const f of fields) shape[f.key] = f.schema;
  return z.object(shape) as z.ZodObject<{
    [F in Fs[number] as F["key"]]: F["schema"];
  }>;
}

export function defaultsFor<const Fs extends readonly Field[]>(
  fields: Fs,
): Partial<ValuesOf<Fs>> {
  const out: Record<string, unknown> = {};

  for (const f of fields) {
    if (f.type === "group") {
      out[f.key] = defaultsFor(f.fields); // recurse — nested partial object
    } else if ("default" in f && f.default !== undefined) {
      out[f.key] = f.default;
    }
  }

  return out as Partial<ValuesOf<Fs>>;
}

// ---------- tool definition ----------

export interface Tool<
  Fs extends readonly Field[] = readonly Field[],
> extends Generatable {
  readonly toolName: string;
  readonly icon: Component<LucideProps>;
  readonly fields: Fs;

  genCode(values: ValuesOf<Fs>): string | void;
  runDirect(values: ValuesOf<Fs>): Primitive | PyFeatureResult;
}

export function defineTool<const Fs extends readonly Field[]>(tool: {
  toolName: string;
  icon: Component<LucideProps>;
  fields: Fs;
  generatesVariable: boolean;
  genCode(values: ValuesOf<Fs>): string | void;
  runDirect(values: ValuesOf<Fs>): Primitive | PyFeatureResult;
}): Tool<Fs> {
  return tool;
}

export interface ToolGroup {
  name: string;
  tools: Tool[];
}
