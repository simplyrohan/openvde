<script lang="ts">
  import { goto } from '$app/navigation';
  import { resolve } from '$app/paths';
  import { currentProject, loadProject } from '$lib/project.svelte';

  /// <reference types="@types/wicg-file-system-access" />

  let browserSupport: boolean;
  if (!window.showDirectoryPicker) {
    browserSupport = false;
  } else {
    browserSupport = true;
  }
</script>

{#if browserSupport}
  <div>
    <button
      class="primary"
      onclick={async () => {
        // try {
        const dirHandle = await window.showDirectoryPicker({
          mode: 'readwrite',
        });

        currentProject.project = await loadProject(dirHandle);

        let studioId = currentProject.project.studios[0].id;

        await goto(resolve(`/part/${studioId}`, {}));
        // } catch (error) {
        //   console.log('cancelled', error);
        // }
      }}>Open Project</button
    >
  </div>
{:else}
  <div>
    <p>
      Your browser does not support the File System Access API. I'll add
      something later to create in-browser projects.
    </p>
  </div>
{/if}

<style lang="scss">
  @use '../styles/abstracts' as *;
  @use '../styles/widgets' as *;

  div {
    display: flex;
    justify-content: center;
    align-items: center;
    height: 100vh;
  }
</style>
