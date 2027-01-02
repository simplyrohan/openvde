<script lang="ts">
  import { NumberExpr } from './NumberExpr.svelte';

  // TODO: draft expressions?
  let { expr = $bindable() }: { expr: NumberExpr | undefined } = $props();

  let valid: true | string = $state(true);

  if (expr === undefined) {
    // not using a default binding bc reasons
    expr = new NumberExpr(0);
  }

  let value = $state<number | undefined>(expr?.fields);

  $effect(() => {
    if (expr && value !== undefined) {
      expr.fields = value;
      valid = expr.validate();
    }
  });
</script>

<input
  type="number"
  class:error={!(valid == true)}
  bind:value
  onfocus={(event) => event.currentTarget.select()}
/>
