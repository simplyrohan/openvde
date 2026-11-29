<script lang="ts" module>
  import { ast } from 'py-ast';
  import { type ExprNode } from 'py-ast';
  import { type LoadContext } from '../codegen.svelte';

  import { getBindingAST, type ShallowEdge } from '$lib/primitives.svelte';
  import type { Expression } from '../expressions.svelte';

  export class EdgeExpr implements Expression<ShallowEdge[]> {
    fields: ShallowEdge[];

    constructor(value: ShallowEdge[]) {
      this.fields = $state(value);
    }

    toAst() {
      // if (!this.validate()) return null;
      const inputModel = this.fields[0].model.binding;

      if (!inputModel) {
        throw new Error('first selected edge does not have a parent model');
      }
      const modelEdges = ast.Call(
        ast.Attribute(getBindingAST(inputModel), 'edges'),
      );

      return ast.List([
        ...this.fields.map((edge) =>
          ast.Subscript(modelEdges, ast.Constant(edge.index)),
        ),
      ]);
    }

    static fromAst(node: ExprNode, ctx: LoadContext) {
      if (node.nodeType != 'List') {
        throw new Error('edges selector expression must be a list');
      }

      const expr = new EdgeExpr([]);
      for (const edge of node.elts) {
        if (edge.nodeType != 'Subscript' || edge.value.nodeType != 'Call') {
          throw new Error('edges must be subscripts of models');
        }

        if (
          edge.value.func.nodeType != 'Attribute' ||
          edge.value.func.attr != 'edges'
        ) {
          throw new Error('expected .edges call');
        }

        const edgeModelName = edge.value.func.value;

        if (edgeModelName.nodeType != 'Name') {
          throw new Error('expected edge model name');
        }

        const edgeModel = ctx.symbols[edgeModelName.id];

        if (!edgeModel) {
          throw new Error(`unknown edge model: ${edgeModelName.id}`);
        }

        const edgeInd = edge.slice;

        if (edgeInd.nodeType != 'Constant') {
          throw new Error('edge index must be constant'); // todo: we'll allow expressions at some point ig
        }

        expr.fields.push({
          id: `edge_${edgeInd.value}`,
          model: edgeModel,
          index: edgeInd.value as number,
        });
      }
      return expr;
    }

    validate(): true {
      return true;
      // return typeof this.fields == 'number';
    }
  }
</script>

<!-- UI -->
<script lang="ts">
  // todo: onmount if no values then inherit selected, otherwise overwrite selected.
  // todo: errors if invalid binding
  import { onMount } from 'svelte';
  import { selected } from '../../selected.svelte';
  import { Trash } from '@lucide/svelte';

  let { value = $bindable() }: { value: Expression<ShallowEdge[]> } = $props();

  // value = new Expression(edgeSelectorExpression, []);
  onMount(() => {
    value = new EdgeExpr([]);
  });

  $effect(() => {
    // console.log('update');
    value.fields = $state.snapshot(selected.edges.map((e) => e.getShallow()));
  });
</script>

<div class="edge-selector">
  {#each selected.edges as selection (selection.id)}
    <span class="edge">
      <span>{selection.id}</span>
      <button
        onclick={() => {
          let ind = selected.edges.indexOf(selection);
          selected.edges.splice(ind, 1);
        }}
      >
        <Trash />
      </button>
    </span>
  {:else}
    <p class="error">No edges selected</p>
  {/each}
</div>

<style lang="scss">
  @use '../../../styles/abstracts' as *;

  .edge-selector {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;

    padding: $spacing * 3;
    border-radius: $radius-md;

    background-color: rgba($bg-3, 0.6);

    min-height: 2rem;

    .edge {
      display: flex;
      gap: 0.5rem;
      justify-content: space-between;

      color: $secondary;

      span {
        font-weight: 500;
      }

      transition: color 0.2s;
      &:hover {
        color: $white;
      }
    }
  }
</style>
