<script module lang="ts">
  import { ast } from 'py-ast';
  import { type Constant } from 'py-ast';
  import { type Expression } from '../expressions.svelte';
  import { type LoadContext } from '../codegen.svelte';

  export class NumberExpr implements Expression<number> {
    fields: number;

    constructor(value: number) {
      this.fields = $state(value);
    }

    toAst() {
      return ast.Constant(this.fields);
    }

    fromAst(node: Constant, _: LoadContext) {
      if (typeof node.value != 'number') {
        throw new TypeError('expected number value for unitNumber parsing');
      }
      return new NumberExpr(node.value);
    }

    validate() {
      return typeof this.fields == 'number';
    }
  }
</script>

<script lang="ts">
  // TODO: draft expressions?
  let { expr = $bindable() }: { expr: NumberExpr | undefined } = $props();

  if (expr === undefined) { // not using a default binding bc reasons
    expr = new NumberExpr(0);
  }
</script>

<input type="number" bind:value={expr.fields} />
