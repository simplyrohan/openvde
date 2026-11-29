// a field instance is the definition of a tool's parameter
// fields' have a value type, and those values are passed to the tool
// ExprField is just a field but the value is an expression instance
// in that case, the expression sort of acts like a wrapper for the real value
// non-expresion fields are meant as configuration for the tool's code generator and won't appear in the final script
import type { Expression, ExpressionConstructor } from './expressions.svelte';

export interface Field<T> {
  key: string;
  label: string;

  defaultValue: () => T;

  showIf?: (_values: Record<string, any>) => boolean;

  validate(value: T): true | string;
}

export class ExprField<
  T extends Expression<any>,
  K extends string,
> implements Field<T> {
  constructor(
    public expr: ExpressionConstructor<T>,
    public key: K,
    public label: string,
    public defaultValue: () => T,
    public showIf?: (_values: Record<string, any>) => boolean,
  ) {}

  validate(value: T): true | string {
    return value.validate();
  }
}

export type ValuesOf<F extends readonly Field<any>[]> = {
  [P in F[number] as P['key']]: P extends Field<infer T> ? T : never;
};
