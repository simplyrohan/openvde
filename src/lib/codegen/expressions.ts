import type { ExprNode } from 'py-ast';
import { Expression, type ExpressionDefinition } from './expressions.svelte';
import type { Face } from '../primitives.svelte';

export const selectorExpression: ExpressionDefinition<Face[]> = {
  expressionName: 'Selector',

  toAst: (values: Face[]): ExprNode => {
    // return
  },

  fromAst: (ast: ExprNode): Expression<Face[]> | undefined => {
    return new Expression(selectorExpression, []);
  },
};
