import type { Expression } from './expressions.svelte';

interface Field<T> {
  key: string;
  label: string;

  showIf: (_values: Record<string, any>) => boolean;
}
