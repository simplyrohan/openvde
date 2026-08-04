<script lang="ts">
  import { execBD } from "$lib/exec-bd";
  import { initPyodide } from "$lib/pyodide";
  import { onMount } from "svelte";

  import { Accordion } from "bits-ui";

  import * as THREE from "three";
  import Viewer from "$lib/Viewer.svelte";
  import FeatureBar from "./FeatureBar.svelte";
  import ScriptEditor from "./ScriptEditor.svelte";
  import type { MeshData } from "$lib/mesh.types";

  let pyodideInit: Promise<void>;
  onMount(async () => {
    pyodideInit = initPyodide();
    await pyodideInit;
  });

  let script: string = "";

  // ---- Viewport
  let scene: THREE.Scene = new THREE.Scene();

  let meshData: MeshData | undefined = $state();

  let mesh: THREE.Mesh = new THREE.Mesh(new THREE.BoxGeometry(10, 10, 10));

  scene.add(mesh);
  $effect(() => {
    if (!meshData) return;
    if (mesh) scene.remove(mesh);

    let geometry = new THREE.BufferGeometry();

    let vertices = new Float32Array(meshData.vertices);
    geometry.setAttribute("position", new THREE.BufferAttribute(vertices, 3));

    let indices = new Uint32Array(meshData.indices);
    geometry.setIndex(new THREE.BufferAttribute(indices, 1));

    geometry.computeVertexNormals();

    let colors = ["red", "green", "blue"];
    let material = new THREE.MeshStandardMaterial({
      color: colors[Math.floor((Math.random() * 30) / 10)],
    });
    mesh = new THREE.Mesh(geometry, material);
    scene.add(mesh);
  });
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

<ScriptEditor bind:meshData />
