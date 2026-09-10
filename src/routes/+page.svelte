<script lang="ts">
  import { goto } from '$app/navigation';
  import { resolve } from '$app/paths';
  import { currentProject, loadProject } from '$lib/project.svelte';

  /// <reference types="@types/wicg-file-system-access" />
</script>

<button
  class="primary"
  onclick={async () => {
    // try {
    const dirHandle = await window.showDirectoryPicker({
      mode: 'readwrite',
    });

    currentProject.project = await loadProject(dirHandle);

    let studioId = currentProject.project.studios[0].id;

    await goto(resolve(`/part/${studioId}`));
    // } catch (error) {
    //   console.log('cancelled', error);
    // }
  }}>Open Project</button
>
