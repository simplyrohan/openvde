<script lang="ts" generics="T extends Tool<any>">
  // import { currentFeature } from '$lib/featureMenu.svelte';
  import { ExprField, type Field } from '$lib/codegen/fields';
  import { X } from '@lucide/svelte';
  import { fly } from 'svelte/transition';
  import { backOut } from 'svelte/easing';
  // import { Expression } from '$lib/codegen/expressions.svelte';
  import type { DraftFeature, Tool } from '$lib/codegen/tools.svelte';
  import type { Studio } from '$lib/codegen/codegen.svelte';
  import UnitNumber, {
    NumberExpr,
  } from '$lib/codegen/expressions/UnitNumber.svelte';

  import Selector, {
    SelectionField,
  } from '$lib/codegen/fields/Selector.svelte';
  import FaceSelector, {
    FaceExpr,
  } from '$lib/codegen/expressions/FaceSelector.svelte';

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
</script>

{#snippet parameter(field: Field<any>)}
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
            <UnitNumber
              bind:expr={draft.fields[field.key] as NumberExpr | undefined}
            />
          {:else if field.expr == FaceExpr}
            <FaceSelector
              bind:value={draft.fields[field.key] as FaceExpr}
              {studio}
            />
          {/if}
        {:else if field instanceof SelectionField}
          <Selector
            {field}
            bind:value={draft.fields[field.key] as string | undefined}
          />
        {/if}
        <!-- {#if field.type == 'group'}
          <div class="field-group">
            {#each field.fields as child (child.key)}
              {@render parameter(child)}
            {/each}
          </div>
        {:else if field.type == 'checkbox'}
          <input
            type="checkbox"
            bind:checked={draft.fields[field.key] as boolean}
          />
        {:else if field.type == 'number'}
          <input type="number" bind:value={draft.fields[field.key]} />
        {:else if field.type == 'text'}
          <input type="text" bind:value={draft.fields[field.key]} />
        {:else if field.type == 'select'}
          <select bind:value={draft.fields[field.key]}>
            {#each field.options as option (option.value)}
              <option value={option.value}>{option.label}</option>
            {/each}
          </select>
        {:else if field.type == 'faces'}
          <FaceSelectorMenu
            bind:value={draft.fields[field.key] as Expression<ShallowFace[]>}
            {studio}
          />
        {:else if field.type == 'edges'}
          <EdgeSelectorMenu
            bind:value={draft.fields[field.key] as Expression<ShallowEdge[]>}
          />
        {:else if field.type == 'studio'}
          <StudioSelectorMenu
            bind:value={draft.fields[field.key] as string}
            {studio}
          />
        {:else}
          <b>Unsupported field type!</b>
        {/if} -->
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
        } else {
          console.log('pushing feature to timeline');
          studio.timeline.items.push(validate);
        }
        // draft = undefined;
        // currentFeature.boundTo = undefined;
        if (onBeforeClose) onBeforeClose();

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

  .field-group {
    padding: 0.5rem;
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
