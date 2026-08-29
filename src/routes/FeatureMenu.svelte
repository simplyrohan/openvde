<script lang="ts">
  import { currentFeature } from '$lib/featureMenu.svelte';
  import { type Field } from '$lib/codegen/tools.svelte';
  import FaceSelectorMenu from './FaceSelectorMenu.svelte';
  import { studio } from '$lib/codegen/codegen.svelte';
  // let { feature }: { feature: Feature } = $props();

  // let state: Record<string, any> = $state({});

  let disabled = $state(true);

  $effect(() => {
    currentFeature.draft?.fields;
    disabled = currentFeature.draft?.validateDraftContext() == false;
  });

  // ripple effect
  $effect(() => {
    //   if (!currentFeature) return;

    console.log('making defaults for new tool context', currentFeature.draft);
    // currentFeature.fields = defaultsFor(currentFeature.feature.fields);

    // TODO: is a cleanup necessary here to discard old feature?
  });

  // $effect(() => {
  //   if (currentFeature.feature?.fields) {
  //     let fields = currentFeature.feature?.fields;
  //     for (let field of fields) {
  //       if (Object.hasOwn(field, "default")) {
  //         state[field.key] = field["default"];
  //       }
  //     }
  //   }
  // });
</script>

{#snippet parameter<F extends Field>(field: Field)}
  {#if currentFeature.draft}
    {#if field.showIf ? field.showIf(currentFeature.draft.fields) : true}
      <label for={field.key}>
        <b
          ><hr />
          {field.label}
          <hr /></b
        >

        {#if field.type == 'group'}
          <div class="field-group">
            {#each field.fields as child}
              {@render parameter(child)}
            {/each}
          </div>
        {:else if field.type == 'checkbox'}
          <input
            type="checkbox"
            bind:checked={currentFeature.draft.fields[field.key]}
          />
        {:else if field.type == 'number'}
          <input
            type="number"
            bind:value={currentFeature.draft.fields[field.key]}
          />
        {:else if field.type == 'text'}
          <input
            type="text"
            bind:value={currentFeature.draft.fields[field.key]}
          />
        {:else if field.type == 'select'}
          <select bind:value={currentFeature.draft.fields[field.key]}>
            {#each field.options as option}
              <option value={option.value}>{option.label}</option>
            {/each}
          </select>
        {:else if field.type == 'faces'}
          <FaceSelectorMenu
            bind:value={currentFeature.draft.fields[field.key]}
          />
        {/if}
      </label>
    {/if}
  {/if}
{/snippet}

{#if currentFeature.draft}
  <div class="feature-menu">
    {#each currentFeature.draft.tool.fields as object}
      {@render parameter(object)}
    {/each}

    <button
      class="primary"
      {disabled}
      onclick={() => {
        let validate = currentFeature.draft!.validateDraftContext();

        if (validate == false) {
          alert('failed!'); // todo: actual error handling
          return;
        }

        // validate
        console.log('pushing feature to timeline');
        studio.timeline.items.push(validate);

        currentFeature.draft = undefined;
      }}>Create Feature</button
    >
  </div>
{/if}

<style lang="scss">
  @use '../styles/abstracts' as *;
  @use '../styles/widgets' as widgets;

  .feature-menu {
    position: absolute;
    left: 2rem;
    top: 2rem;

    display: flex;
    flex-direction: column;
    gap: 0.75rem;

    padding: 1rem;

    background-color: rgba($bg-2, 0.6);
    backdrop-filter: blur(2rem);

    border: $hairline 0.75px solid;
    border-radius: $radius-xl;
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
