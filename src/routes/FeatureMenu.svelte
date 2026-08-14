<script lang="ts">
  import { currentFeature } from "$lib/featureMenu.svelte";
  import type { Field, ValuesOf } from "$lib/tools.types";
  import type { FogExp2 } from "three";
  import { optional } from "zod";
  import FaceSelectorMenu from "./FaceSelectorMenu.svelte";
  // let { feature }: { feature: Feature } = $props();

  let fields = currentFeature.feature?.fields;

  let state: any = $state({});
</script>

{#snippet parameter(field: Field)}
  {#if field.showIf ? field.showIf(state) : true}
    <b>{field.label}</b>

    {#if field.type == "group"}
      <div class="field-group">
        {#each field.fields as child}
          {@render parameter(child)}
        {/each}
      </div>
    {:else if field.type == "checkbox"}
      <input type="checkbox" bind:checked={state[field.key]} />
    {:else if field.type == "number"}
      <input type="number" bind:value={state[field.key]} />
    {:else if field.type == "text"}
      <input type="text" bind:value={state[field.key]} />
    {:else if field.type == "select"}
      <select bind:value={state[field.key]}>
        {#each field.options as option}
          <option value={option.value}>{option.label}</option>
        {/each}
      </select>
    {:else if field.type == "faces"}
      <FaceSelectorMenu bind:value={state[field.key]} />
    {/if}
  {/if}
{/snippet}

{#if currentFeature.feature}
  <div class="feature-menu">
    {#each currentFeature.feature?.fields as object}
      <!-- {name}
      {type} -->
      <!-- {JSON.stringify(object)} -->
      {@render parameter(object)}
    {/each}
  </div>
{/if}

<style lang="scss">
  @use "../styles/abstracts" as *;

  .feature-menu {
    position: absolute;
    left: 2rem;
    top: 2rem;

    display: flex;
    flex-direction: column;

    padding: 1rem;

    background-color: rgba($bg-2, 0.6);
    backdrop-filter: blur(2rem);

    border: $hairline 0.75px solid;
    border-radius: $radius-xl;
  }

  .field-group {
    padding: 0.5rem;
  }
</style>
