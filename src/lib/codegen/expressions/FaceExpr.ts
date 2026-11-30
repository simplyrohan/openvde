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
