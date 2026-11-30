<script lang="ts" generics="T extends string">
  import type { SelectionField } from './SelectionField';

  // TODO: draft expressions?
  let {
    field,
    value = $bindable(),
  }: { field: SelectionField<T>; value: T | undefined } = $props();

  // this really shouldn't be in an effect because after the first run it'll never run again
  $effect(() => {
    if (value === undefined) {
      value = field.defaultValue();
    }
  });
</script>

<select bind:value>
  {#each field.options as option (option)}
    <!-- see the todo above -->
    <option value={option}>{option}</option>
  {/each}
</select>
