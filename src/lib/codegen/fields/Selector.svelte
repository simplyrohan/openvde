<script module lang="ts">
  // todo: key/label for options
  import type { Field } from '../fields';

  // why is svelte making my life hell by not supporting typescript's most useful feature
  export class SelectionField<T extends string> implements Field<T> {
    public key: string;
    public label: string;
    public defaultValue: () => T;
    public showIf?: (_values: Record<string, any>) => boolean;

    public options: Array<T>;

    constructor(
      key: string,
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

    validate(value: any) {
      return this.options.includes(value)
        ? true
        : 'value is not a valid option';
    }
  }
</script>

<script lang="ts" generics="T extends string">
  // TODO: draft expressions?
  let {
    field,
    value = $bindable(),
  }: { field: SelectionField<T>; value: T | undefined } = $props();

  if (value === undefined) {
    value = field.defaultValue();
  }
</script>

<select bind:value>
  {#each field.options as option (option)}
    <!-- see the todo above -->
    <option value={option}>{option}</option>
  {/each}
</select>
