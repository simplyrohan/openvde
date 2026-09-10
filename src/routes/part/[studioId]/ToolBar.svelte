<script lang="ts">
  import ToolOption from './ToolOption.svelte';
  import type { ToolGroup } from '$lib/codegen/tools';
  import type { DraftFeature } from '$lib/codegen/tools.svelte';

  let {
    toolGroups,
    draft = $bindable(),
  }: { toolGroups: ToolGroup[]; draft: DraftFeature | undefined } = $props();
</script>

<div class="featurebar">
  {#each toolGroups as toolGroup (toolGroup.name)}
    <ToolOption {toolGroup} bind:draft />
  {/each}
</div>

<style lang="scss">
  @use '../../../styles/abstracts' as *;
  .featurebar {
    position: fixed;
    left: 50%;
    transform: translateX(-50%);
    bottom: 2rem;
    padding: 0.5rem;

    background-color: rgba($bg-2, 0.6);
    backdrop-filter: blur(2rem);

    border: $hairline 0.75px solid;
    border-radius: $radius-xl;

    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: center;

    gap: 0.5rem;
  }
</style>
