<script lang="ts">
  import { currentFeature } from "$lib/featureMenu.svelte";
  // let { feature }: { feature: Feature } = $props();
</script>

{#if currentFeature.feature}
  <div class="feature-menu">
    {#each Object.entries(currentFeature.feature?.parameterSchema.shape) as [name, type]}
      {name}
      {type}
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
</style>
