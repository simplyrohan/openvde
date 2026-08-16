import { type LucideProps } from "@lucide/svelte";
import type { Component } from "svelte";
import { z } from "zod";
import type { Generatable, Selector } from "./generation.types";
import type { Face, Primitive } from "./primitives.types";
import type { PyProxy } from "pyodide/ffi";

type BaseField = {
  key: string;
  label: string;
  showIf?: (values: any) => boolean;
};

type TextField = BaseField & { type: "text"; default?: string };
type NumberField = BaseField & { type: "number"; default?: number };
type CheckboxField = BaseField & { type: "checkbox"; default?: boolean };
type SelectField<
  Opt extends readonly { label: string; value: string }[] = any,
> = BaseField & {
  type: "select";
  options: Opt;
  default?: Opt[number]["value"];
};
type GroupField<Fs extends readonly Field[] = readonly Field[]> = BaseField & {
  type: "group";
  fields: Fs;
}; // nests
type FacesField = BaseField & { type: "faces" };

export type Field =
  | TextField
  | NumberField
  | CheckboxField
  | SelectField
  | GroupField<readonly Field[]>
  | FacesField;

type FieldValue<F extends Field> = F extends TextField
  ? string
  : F extends NumberField
    ? number
    : F extends CheckboxField
      ? boolean
      : F extends SelectField<infer O>
        ? O[number]["value"]
        : F extends GroupField<infer Fs>
          ? ValuesOf<Fs>
          : F extends FacesField
            ? Selector<Face[]>
            : never;

export type ValuesOf<Fs extends readonly Field[]> = {
  [F in Fs[number] as F["key"]]: FieldValue<F>;
};

// ---------- tool definition ----------

// function defineTool<const Fs extends readonly Field[]>(tool: {
//   name: string;
//   fields: Fs;
//   generate: (values: ValuesOf<Fs>) => string;
// }) {
//   return tool;
// }

export interface Tool<
  Fs extends readonly Field[] = readonly Field[],
> extends Generatable {
  readonly toolName: string;
  readonly icon: Component<LucideProps>;
  readonly fields: Fs;

  genCode(values: ValuesOf<Fs>): string | void;
  runDirect(values: ValuesOf<Fs>): Primitive | PyProxy;
}

export interface ToolGroup {
  name: string;
  tools: Tool[];
}
