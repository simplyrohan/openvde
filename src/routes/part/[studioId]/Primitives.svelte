<script lang="ts">
  import type { ShallowBinding } from '$lib/primitives.svelte';

  let { bindings = $bindable() }: { bindings: ShallowBinding[] } = $props();
</script>

<div class="primitives">
  {#each bindings as binding (binding.id)}
    <span>{binding.name}</span>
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
</style>
