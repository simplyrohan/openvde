<script lang="ts">
  import { Eye, EyeOff } from '@lucide/svelte';
  import { selected, selection } from '$lib/selected.svelte';
  import { Model, type Plane } from '$lib/primitives.svelte';

  let { models }: { models: (Model | Plane)[] } = $props();
</script>

<div class="primitives">
  {#each models as model (model)}
    <div class="model-row" class:hidden={!model.visible}>
      {#if model instanceof Model}
        <button
          class="model-name"
          disabled={!!selection.active && selection.active !== 'models'}
          onmousedown={(event) => {
            if (selection.active === 'models') event.preventDefault();
          }}
          aria-pressed={model.selected}
          onclick={() => {
            if (model.selected) {
              const index = selected.models.findIndex(
                (selection) => selection.binding?.id === model.binding?.id,
              );
              selected.models.splice(index, 1);
            } else {
              selected.models.push(model.getShallow());
            }
          }}
          onpointerenter={() => (model.hovered = true)}
          onpointerleave={() => (model.hovered = false)}
          >{model.binding?.name}</button
        >
      {:else}
        <button
          class="model-name"
          disabled={!!selection.active}
          aria-pressed={model.selected}
          onclick={() => {
            if (model.selected) {
              const index = selected.planes.findIndex(
                (selection) => selection.binding.id === model.binding.id,
              );
              selected.planes.splice(index, 1);
            } else {
              selected.planes.push(model.getShallow());
            }
          }}
          onpointerenter={() => (model.hovered = true)}
          onpointerleave={() => (model.hovered = false)}
          >{model.binding.name}</button
        >
      {/if}
      <button
        class="icon-button"
        aria-label={`${model.visible ? 'Hide' : 'Show'} ${model.binding?.name}`}
        title={`${model.visible ? 'Hide' : 'Show'} ${model.binding?.name}`}
        aria-pressed={!model.visible}
        onclick={() => {
          model.visible = !model.visible;
          model.hovered = false;
        }}
      >
        {#if model.visible}<Eye />{:else}<EyeOff />{/if}
      </button>
    </div>
  {/each}
</div>

<style lang="scss">
  @use '../../../styles/abstracts' as *;
  @use '../../../styles/widgets' as widgets;

  .primitives {
    @include widgets.overlay();

    position: static;
    left: 2rem;
    bottom: 2rem;

    display: flex;
    flex-direction: column;
    gap: 0.75rem;

    padding: 1rem;
  }

  .model-row {
    display: flex;
    align-items: center;
    gap: 0.75rem;

    &.hidden .model-name {
      color: $secondary;
      opacity: 0.6;
    }
  }

  .model-name {
    flex: 1;
  }
</style>
