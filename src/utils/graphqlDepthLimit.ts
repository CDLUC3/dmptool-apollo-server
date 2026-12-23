import {
  ASTVisitor,
  FragmentDefinitionNode,
  GraphQLError,
  Kind, OperationDefinitionNode,
  SelectionSetNode,
  ValidationContext,
  ValidationRule,
} from 'graphql';

/**
 * A GraphQL validation rule that rejects operations nested deeper than `maxDepth`.
 * A root field has a depth of 1. Fragments are followed, and introspection fields
 * (those starting with `__`) are ignored.
 *
 * @param maxDepth the deepest level of nesting allowed
 * @returns a validation rule that can be used in the `validationRules` option of `graphql()`
 */
export const depthLimitRule = (maxDepth: number): ValidationRule => {
  return (context: ValidationContext): ASTVisitor => {
    const fragments: Record<string, FragmentDefinitionNode> = {};
    for (const def of context.getDocument().definitions) {
      if (def.kind === Kind.FRAGMENT_DEFINITION) {
        fragments[def.name.value] = def;
      }
    }

    // Returns the depth of the selection set, or `Infinity` as soon as the limit is exceeded
    const measure = (
      selectionSet: SelectionSetNode | undefined,
      depth: number,
      visiting: Set<string>
    ): number => {
      let deepest: number = depth;
      for (const selection of selectionSet?.selections ?? []) {
        let current: number = depth;
        // Ignore introspection fields, which are always at depth 1
        if (selection.kind === Kind.FIELD) {
          if (selection.name.value.startsWith('__')) continue;

          current = measure(selection.selectionSet, depth + 1, visiting);

        } else if (selection.kind === Kind.INLINE_FRAGMENT) {
          current = measure(selection.selectionSet, depth, visiting);

        } else if (!visiting.has(selection.name.value)) {
          // Fragment spread. Cycles are reported by another rule, so just don't follow them
          const next: Set<string> = new Set(visiting).add(selection.name.value);
          current = measure(fragments[selection.name.value]?.selectionSet, depth, next);
        }
        deepest = Math.max(deepest, current);
        if (deepest > maxDepth) return Infinity;
      }
      return deepest;
    };

    return {
      OperationDefinition(node: OperationDefinitionNode): void {
        if (measure(node.selectionSet, 0, new Set()) > maxDepth) {
          const name: string = node.name?.value ? `'${node.name.value}'` : 'anonymous operation';
          context.reportError(
            new GraphQLError(
              `The ${name} exceeds the maximum query depth of ${maxDepth}`,
              { nodes: [node], extensions: { code: 'QUERY_TOO_DEEP' } }
            )
          );
        }
      },
    };
  };
}
