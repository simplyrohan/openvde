// todo: key/label for options
import type { Field } from '../fields';

// why is svelte making my life hell by not supporting typescript's most useful feature
export class SelectionField<
  T extends string,
  K extends string = string,
> implements Field<T> {
  public key: K;
  public label: string;
  public defaultValue: () => T;
  public showIf?: (_values: Record<string, any>) => boolean;

  public options: Array<T>;

  constructor(
    key: K,
    label: string,
    options: Array<T>, // technically typescript doesn't ensure every union member shows up in the array because arrays are ordered and unions are unorded, but i don't care
    defaultValue: () => T,
    showIf?: (_values: Record<string, any>) => boolean,
  ) {
    this.key = key;
    this.label = label;
    this.defaultValue = defaultValue;
    this.showIf = showIf;

    this.options = options;
  }

  validate(value: T) {
    return this.options.includes(value) ? true : 'value is not a valid option';
  }
}
