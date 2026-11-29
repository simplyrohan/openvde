<script lang="ts" module>
  import { ast } from 'py-ast';
  import { type ExprNode } from 'py-ast';
  import { type LoadContext } from '../codegen.svelte';

  import { getBindingAST, type ShallowFace } from '$lib/primitives.svelte';
  import type { Expression } from '../expressions.svelte';

  export class FaceExpr implements Expression<ShallowFace[]> {
    fields: ShallowFace[];

    constructor(value: ShallowFace[]) {
      this.fields = $state(value);
    }

    toAst() {
      // if (!this.validate()) return null;
      const inputModel = this.fields[0].model.binding;

      if (!inputModel) {
        throw new Error('first selected face does not have a parent model');
      }

      const modelFaces = ast.Call(
        ast.Attribute(getBindingAST(inputModel), 'faces'),
      );

      return ast.List([
        ...this.fields.map((face) =>
          ast.Subscript(modelFaces, ast.Constant(face.index)),
        ),
      ]);
    }

    static fromAst(node: ExprNode, ctx: LoadContext) {
      // fromAst: (ast, ctx): Expression<ShallowFace[]> | undefined => {
      if (node.nodeType != 'List') {
        throw new Error('Faces selector expression must be a list');
      }

      const expr = new FaceExpr([]);
      for (const face of node.elts) {
        if (face.nodeType != 'Subscript' || face.value.nodeType != 'Call') {
          throw new Error('Faces must be subscripts of models');
        }

        if (
          face.value.func.nodeType != 'Attribute' ||
          face.value.func.attr != 'faces'
        ) {
          throw new Error('expected .faces call');
        }

        const faceModelName = face.value.func.value;

        if (faceModelName.nodeType != 'Name') {
          throw new Error('expected face model name');
        }

        const faceModel = ctx.symbols[faceModelName.id];

        if (!faceModel) {
          throw new Error(`unknown face model: ${faceModelName.id}`);
        }

        const faceInd = face.slice;

        if (faceInd.nodeType != 'Constant') {
          throw new Error('Face index must be constant'); // todo: we'll allow expressions at some point ig
        }

        expr.fields.push({
          id: `face_${faceInd.value}`,
          model: faceModel,
          index: faceInd.value as number,
        });
      }
      return expr;
    }

    validate(): string | true {
      // todo: validate
      return true;
      // return typeof this.fields ==  ? ;
    }
  }
</script>

<!-- UI -->
<script lang="ts">
  import type { Studio } from '$lib/codegen/codegen.svelte';
  import { Model, type Face } from '$lib/primitives.svelte';
  // todo: onmount if no values then inherit selected, otherwise overwrite selected.
  // todo: errors if invalid binding
  // features and selectors hold shallow faces
  // we will map them to the current full faces on mount (based on index)
  // we'll need to implement a "context" to make sure to get the model at the current timeline position
  import { onMount } from 'svelte';
  import { selected } from '../../selected.svelte';
  import { Trash } from '@lucide/svelte';

  let {
    studio,
    value = $bindable(),
  }: { studio: Studio; value: Expression<ShallowFace[]> | undefined } =
    $props();

  onMount(async () => {
    if (!value) {
      console.log('no value, creating new expression');
      value = new FaceExpr([]);
    } else {
      // get full faces from shallow
      // todo: multimodel support
      const model = (await studio.entities)[0];
      if (!(model instanceof Model)) {
        throw new Error('Face selection requires a model');
      }
      selected.faces = model.threeChildren.filter(
        (f): f is Face =>
          f.type == 'face' && value!.fields.some((v) => v.id === f.id),
      );
    }
  });

  $effect(() => {
    if (!value) return;

    value.fields = $state.snapshot(
      selected.faces.map((f) => {
        console.log(f);
        return f.getShallow();
      }),
    );
  });
</script>

<div class="face-selector">
  {#each selected.faces as selection (selection.id)}
    <span class="face">
      <span>{selection.id}</span>
      <button
        onclick={() => {
          let ind = selected.faces.indexOf(selection);
          selected.faces.splice(ind, 1);
        }}
      >
        <Trash />
      </button>
    </span>
  {:else}
    <p class="error">No faces selected</p>
  {/each}
</div>

<style lang="scss">
  @use '../../../styles/abstracts' as *;

  .face-selector {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;

    padding: $spacing * 3;
    border-radius: $radius-md;

    background-color: rgba($bg-3, 0.6);

    min-height: 2rem;

    .face {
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
