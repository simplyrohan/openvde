<script lang="ts" generics="T extends Tool">
  // import { currentFeature } from '$lib/featureMenu.svelte';
  import { ExprField, type Field } from '$lib/codegen/fields';
  import { X } from '@lucide/svelte';
  import { fly } from 'svelte/transition';
  import { backOut } from 'svelte/easing';
  // import { Expression } from '$lib/codegen/expressions.svelte';
  import type { DraftFeature, Tool } from '$lib/codegen/tools.svelte';
  import type { Studio } from '$lib/codegen/codegen.svelte';
  import UnitNumber from '$lib/codegen/expressions/UnitNumber.svelte';

  import Selector from '$lib/codegen/fields/Selector.svelte';
  import FaceSelector from '$lib/codegen/expressions/FaceSelector.svelte';
  import { FaceExpr } from '$lib/codegen/expressions/FaceExpr.svelte';

  import EdgeSelector from '$lib/codegen/expressions/EdgeSelector.svelte';
  import { EdgeExpr } from '$lib/codegen/expressions/EdgeExpr.svelte';
  import ModelSelector from '$lib/codegen/expressions/ModelSelector.svelte';
  import { ModelExpr } from '$lib/codegen/expressions/ModelExpr.svelte';
  import { NumberExpr } from '$lib/codegen/expressions/NumberExpr.svelte';
  import { SelectionField } from '$lib/codegen/fields/SelectionField';
  import { onDestroy, onMount } from 'svelte';

  let {
    draft,
    studio,
    boundTo,
    onBeforeClose,
    onAfterClose,
  }: {
    draft: DraftFeature<T> | undefined;
    studio: Studio;
    boundTo?: T;
    onBeforeClose?: () => void;
    onAfterClose?: () => void;
  } = $props();

  let disabled = $derived(draft?.validateDraftContext() == false);

  let originalTimelineIndex: number | undefined;
  onMount(() => {
    originalTimelineIndex = $state.snapshot(studio.timeline.index);
    if (boundTo) {
      studio.timeline.index = studio.timeline.items.indexOf(boundTo);
    } else {
      studio.timeline.index = undefined;
    }
  });

  onDestroy(() => {
    studio.timeline.index = originalTimelineIndex;
  });
</script>

{#snippet parameter(field: Field<unknown>)}
  {@const key = field.key}
  {#if draft}
    {#if field.showIf ? field.showIf(draft.fields) : true}
      <label for={field.key}>
        <b
          ><hr />
          {field.label}
          <hr /></b
        >

        {#if field instanceof ExprField}
          {#if field.expr == NumberExpr}
            <!-- should #key be on the entire component? -->
            {#key draft}
              <UnitNumber
                bind:expr={draft.fields[key] as NumberExpr | undefined}
              />
            {/key}
          {:else if field.expr == FaceExpr}
            <FaceSelector bind:expr={draft.fields[key] as FaceExpr} />
          {:else if field.expr == EdgeExpr}
            {#key draft}
              <EdgeSelector bind:expr={draft.fields[key] as EdgeExpr} />
            {/key}
          {:else if field.expr == ModelExpr}
            {#key draft}
              <ModelSelector bind:expr={draft.fields[key] as ModelExpr} />
            {/key}
          {/if}
        {:else if field instanceof SelectionField}
          <Selector
            {field}
            bind:value={draft.fields[key] as string | undefined}
          />
        {/if}
      </label>
    {/if}
  {/if}
{/snippet}

{#if draft}
  <div
    class="feature-menu"
    transition:fly={{ duration: 350, x: -200, opacity: 0, easing: backOut }}
  >
    <span class="title">
      <span>{draft.tool.toolName} </span>
      <button
        class="icon-button"
        onclick={() => {
          draft = undefined;
          studio.timeline.index = originalTimelineIndex;
        }}
      >
        <X />
      </button>
    </span>
    <div class="fields">
      {#each draft.tool.fs as object (object.key)}
        {@render parameter(object)}
      {/each}
    </div>

    <button
      class="primary"
      {disabled}
      onclick={async () => {
        if (!draft) return;

        let validate = draft.validateDraftContext();

        if (validate == false) {
          alert('failed!'); // todo: actual error handling
          return;
        }

        if (boundTo) {
          console.log('updating bound feature', validate.toolName);
          boundTo.fields = validate.fields;
          boundTo.dirty = true;
        } else {
          console.log('pushing feature to timeline');
          studio.timeline.items.push(validate);
        }
        // draft = undefined;
        // currentFeature.boundTo = undefined;
        if (onBeforeClose) onBeforeClose();
        studio.timeline.index = originalTimelineIndex;

        await studio.regenFeatures();

        if (onAfterClose) onAfterClose();
      }}>Create Feature</button
    >
  </div>
{/if}

<style lang="scss">
  @use '../../styles/abstracts' as *;
  @use '../../styles/widgets' as widgets;

  .feature-menu {
    @include widgets.overlay();

    left: 2rem;
    top: 6rem;

    display: flex;
    flex-direction: column;
    gap: 0.5rem;

    padding: 1rem;

    border-radius: $radius-xl;
  }

  .title {
    display: flex;
    justify-content: space-between;
    align-items: center;

    span {
      font-weight: 500;
    }

    transition: color 0.2s;
  }

  label {
    display: flex;
    flex-direction: column;
    gap: 0.2rem;

    b {
      @include widgets.mono-header();

      color: $secondary;
    }
  }
</style>
