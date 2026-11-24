// a field instance is the definition of a tool's parameter
// fields' have a value type, and those values are passed to the tool
// ExprField is just a field but the value is an expression instance
// in that case, the expression sort of acts like a wrapper for the real value
// non-expresion fields are meant as configuration for the tool's code generator and won't appear in the final script
import type { Expression } from './expressions.svelte';

export interface Field<T> {
  key: string;
  label: string;

  showIf?: (_values: Record<string, any>) => boolean;
}

export class ExprField<T extends Expression<any>> implements Field<T> {
  constructor(
    public expr: T,
    public key: string,
    public label: string,
    public showIf?: (_values: Record<string, any>) => boolean,
  ) {}
}

export type ValuesOf<F extends readonly Field<any>[]> = {
  [P in F[number] as P["key"]]: P extends Field<infer T> ? T : never;
};
