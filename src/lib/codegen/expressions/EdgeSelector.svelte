<script lang="ts">
  // todo: onmount if no values then inherit selected, otherwise overwrite selected.
  // todo: errors if invalid binding
  import { Model, type Edge, type ShallowEdge } from '$lib/primitives.svelte';
  import { Trash } from '@lucide/svelte';
  import { onMount } from 'svelte';
  import { selected } from '../../selected.svelte';
  import type { Studio } from '../codegen.svelte';
  import { EdgeExpr } from './EdgeExpr';

  let { studio, value = $bindable() }: { studio: Studio; value: EdgeExpr } =
    $props();

  let ready = $state(false);
  let fields = $derived(
    ready ? selected.edges.map((edge) => edge.getShallow()) : [],
  );
  let validation = $derived(new EdgeExpr(fields).validate());

  function matches(edge: Edge, saved: ShallowEdge) {
    return (
      edge.index === saved.index &&
      edge.model.binding?.id === saved.model.binding?.id
    );
  }

  onMount(() => {
    if (!value.fields.length) {
      ready = true;
      return;
    }

    let mounted = true;
    void studio.entities.then(
      (entities) => {
        if (!mounted) return;

        const visibleEdges = entities
          .flatMap((entity) =>
            entity instanceof Model ? entity.threeChildren : [],
          )
          .filter((node): node is Edge => node.type === 'edge');
        const restored = visibleEdges.filter((edge) =>
          value.fields.some((saved) => matches(edge, saved)),
        );
        for (const edge of selected.edges) edge.selected = false;
        for (const edge of restored) edge.selected = true;
        selected.edges = restored;
        ready = true;
      },
      (error) => console.error('Could not restore selected edges', error),
    );

    return () => {
      mounted = false;
    };
  });

  $effect(() => {
    if (!ready) return;

    value.fields = fields;
  });

  function removeEdge(edge: Edge) {
    edge.selected = false;
    selected.edges = selected.edges.filter((selection) => selection !== edge);
  }
</script>

<div class="edge-selector">
  {#each ready ? selected.edges : [] as selection (`${selection.model.binding?.id}:${selection.id}`)}
    <span class="edge">
      <span>{selection.id}</span>
      <button
        type="button"
        aria-label={`Remove ${selection.id}`}
        onclick={() => removeEdge(selection)}
      >
        <Trash />
      </button>
    </span>
  {/each}
  {#if ready && validation !== true}
    <p class="error">{validation}</p>
  {/if}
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
