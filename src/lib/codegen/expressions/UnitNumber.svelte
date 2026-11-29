<script module lang="ts">
  import { ast } from 'py-ast';
  import { type ExprNode } from 'py-ast';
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

    static fromAst(node: ExprNode, _: LoadContext) {
      if (node.nodeType != 'Constant' || typeof node.value != 'number') {
        throw new TypeError('expected number value for unitNumber parsing');
      }
      return new NumberExpr(node.value);

      // let length: number | undefined;
      // if (extrudeCall.args[1].nodeType == 'Constant') {
      //   length = extrudeCall.args[1].value as number;
      // } else if (extrudeCall.args[1].nodeType == 'UnaryOp') {
      //   length = -((extrudeCall.args[1].operand as Constant).value as number);
      // } else {
      //   throw new Error('invalid length');
      // }
    }

    validate() {
      return typeof this.fields == 'number' ? true : 'value is not a number';
    }
  }
</script>

<script lang="ts">
  // TODO: draft expressions?
  let { expr = $bindable() }: { expr: NumberExpr | undefined } = $props();

  if (expr === undefined) {
    // not using a default binding bc reasons
    expr = new NumberExpr(0);
  }
</script>

<input type="number" bind:value={expr.fields} />
