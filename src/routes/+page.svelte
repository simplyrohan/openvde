<script lang="ts">
  import { goto } from '$app/navigation';
  import { resolve } from '$app/paths';
  import { Studio } from '$lib/codegen/codegen.svelte';
  import { currentProject, loadProject } from '$lib/project.svelte';
  /// <reference types="@types/wicg-file-system-access" />

  let browserSupport: boolean;
  if (!window.showDirectoryPicker) {
    browserSupport = false;
  } else {
    browserSupport = true;
  }
</script>

<div>
  <button
    class="primary"
    onclick={async () => {
      let dirHandle: FileSystemDirectoryHandle;
      if (browserSupport) {
        dirHandle = await showDirectoryPicker({
          mode: 'readwrite',
        });
      } else {
        dirHandle = await navigator.storage.getDirectory();
      }

      currentProject.project = await loadProject(dirHandle);

      let studioId;
      if (currentProject.project.studios.length > 0) {
        studioId = currentProject.project.studios[0].id;
      } else {
        let handle = await currentProject.project?.dirHandle?.getFileHandle(
          `foo.py`,
          { create: true },
        );

        if (handle) {
          let studio = Studio.fromCode('', handle);
          currentProject.project.studios.push(studio);
          studioId = studio.id;
        }
      }
      await goto(resolve(`/part/${studioId}`, {}));
    }}
    >{#if browserSupport}Open Project{:else}Open Project (in-browser, single
      project){/if}</button
  >
</div>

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
