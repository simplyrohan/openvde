<script lang="ts">
  import { execBD } from "$lib/exec-bd";
  import { initPyodide } from "$lib/pyodide";
  import { onMount } from "svelte";

  import { Accordion } from "bits-ui";

  import * as THREE from "three";
  import Viewer from "$lib/Viewer.svelte";
  import FeatureBar from "./FeatureBar.svelte";

  let pyodideInit: Promise<void>;
  onMount(async () => {
    pyodideInit = initPyodide();
    await pyodideInit;
  });

  let script: string = "";

  // ---- Viewport
  let scene: THREE.Scene = new THREE.Scene();

  scene.add(new THREE.Mesh(new THREE.BoxGeometry(10, 10, 10)));
</script>

<!-- {#await pyodideInit}
  <b>Loading pyodide...</b>
{/await} -->

<Viewer {scene} />

<!-- <textarea bind:value={script}></textarea>

<button
  onclick={() => {
    execBD(script);
  }}>Run</button
> -->

<FeatureBar />
