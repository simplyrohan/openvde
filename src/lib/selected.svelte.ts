import type {
  ShallowBinding,
  ShallowEdge,
  ShallowFace,
  ShallowModel,
  ShallowPlane,
} from '$lib/primitives.svelte';

export const selected: {
  faces: ShallowFace[];
  edges: ShallowEdge[];
  models: ShallowModel[];
  planes: ShallowPlane[];
} = $state({
  faces: [],
  edges: [],
  models: [],
  planes: [],
});

export type SelectorType = Exclude<keyof typeof selected, 'planes'>;

export const selection = $state<{ active?: SelectorType }>({});

export function clearSelection(keep?: SelectorType) {
  selection.active = keep;
  if (keep !== 'edges') selected.edges = [];
  if (keep !== 'faces') selected.faces = [];
  if (keep !== 'models') selected.models = [];
  selected.planes = [];
}

export function pruneSelection(bindings: readonly ShallowBinding[]) {
  const revisions = new Map(
    bindings.filter((b) => b.proxyKey).map((b) => [b.id, b.revision]),
  );

  // Geometry IDs can be reused when a binding is regenerated.
  for (const items of Object.values(selected)) {
    for (let i = items.length - 1; i >= 0; i--) {
      const item = items[i];
      const binding = 'model' in item ? item.model.binding : item.binding;
      if (!binding || revisions.get(binding.id) !== binding.revision) {
        items.splice(i, 1);
      }
    }
  }
}
