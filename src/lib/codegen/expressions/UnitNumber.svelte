<script lang="ts" module>
  import { ast } from 'py-ast';
  import { type Constant } from 'py-ast';
  import { type Expression } from '../expressions.svelte';
  import { type LoadContext } from '../codegen.svelte';

  class NumberExpr implements Expression<number> {
    fields: number;

    constructor(value: number) {
      this.fields = $state(value);
    }

    toAst() {
      // if (!this.validate()) return null;
      return ast.Constant(this.fields);
    }

    fromAst(node: Constant, ctx: LoadContext) {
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
  let { expr }: { expr: Expression<number> } = $props();
</script>

<input type="number" bind:value={expr.fields} />
