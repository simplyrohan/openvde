<script lang="ts">
  import type { Studio } from '$lib/codegen/codegen.svelte';
  import { currentProject } from '$lib/project.svelte';

  let {
    studio,
    value = $bindable(),
  }: { studio: Studio; value: string | undefined } = $props();
</script>

<select bind:value>
  {#each currentProject.project?.studios as studioOpt (studioOpt.id)}
    {#if studioOpt.id != studio.id}
      <option value={studioOpt.fileHandle.name}
        >{studioOpt.fileHandle.name}</option
      >
    {/if}
  {/each}
</select>
