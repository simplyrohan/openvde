<script lang="ts">
  import { goto } from '$app/navigation';
  import { resolve } from '$app/paths';
  import { Studio } from '$lib/codegen/codegen.svelte';
  import { currentProject, loadProject } from '$lib/project.svelte';
  /// <reference types="@types/wicg-file-system-access" />

  const browserSupport = typeof window.showDirectoryPicker === 'function';

  async function openProject() {
    const dir = browserSupport
      ? await showDirectoryPicker({ mode: 'readwrite' })
      : await navigator.storage.getDirectory();
    await openDirectory(dir);
  }

  async function createDemoProject() {
    const root = await navigator.storage.getDirectory();
    const dir = await root.getDirectoryHandle(`demo-${crypto.randomUUID()}`, {
      create: true,
    });
    const file = await dir.getFileHandle('demo.py', { create: true });
    const writable = await file.createWritable();
    await writable.write(
      'from build123d import Box\n\nmodel = Box(10, 10, 10)\n',
    );
    await writable.close();
    await openDirectory(dir);
  }

  async function openDirectory(dir: FileSystemDirectoryHandle) {
    const project = await loadProject(dir);
    if (project.studios.length === 0) {
      const file = await dir.getFileHandle('foo.py', { create: true });
      project.studios.push(Studio.fromCode('', file));
    }
    currentProject.project = project;
    await goto(resolve(`/part/${project.studios[0].id}`, {}));
  }
</script>

<div>
  <button class="primary" onclick={openProject}>
    {browserSupport
      ? 'Open Project (filesystem)'
      : 'Open Project (in-browser, single project)'}
  </button>
  {#if browserSupport}
  <button class="primary" onclick={createDemoProject}
    >Create Project (in-browser, OPFS)</button
  >
  {/if}
</div>

<style lang="scss">
  @use '../styles/abstracts' as *;
  @use '../styles/widgets' as *;

  div {
    display: flex;
    flex-wrap: wrap;
    align-content: center;
    gap: 1rem;
    justify-content: center;
    align-items: center;
    height: 100vh;
  }
</style>
