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
