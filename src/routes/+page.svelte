<script lang="ts">
  import { execBD } from "$lib/exec-bd";
  import { initPyodide } from "$lib/pyodide";
  import { onMount } from "svelte";

  let pyodideInit: Promise<void>;
  onMount(async () => {
    pyodideInit = initPyodide();
    await pyodideInit;
  });

  let script: string = "";
</script>

{#await pyodideInit}
  <b>Loading pyodide...</b>
{/await}

<textarea bind:value={script}></textarea>

<button
  onclick={() => {
    execBD(script);
  }}>Run</button
>
