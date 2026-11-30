<script lang="ts">
  import { NumberExpr } from './NumberExpr';

  // TODO: draft expressions?
  let { expr = $bindable() }: { expr: NumberExpr | undefined } = $props();

  if (expr === undefined) {
    // not using a default binding bc reasons
    expr = new NumberExpr(0);
  }
</script>

<input type="number" bind:value={expr.fields} />
