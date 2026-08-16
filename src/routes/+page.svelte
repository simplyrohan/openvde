<script lang="ts">
  import { initPyodide } from "$lib/pyodide";
  import { onMount } from "svelte";

  import * as THREE from "three";
  import ToolBar from "./ToolBar.svelte";
  import ScriptEditor from "./ScriptEditor.svelte";
  import type { MeshData } from "$lib/mesh.types";
  import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
  import { type ToolGroup } from "../lib/tools.types";
  import Viewer2 from "$lib/Viewer2.svelte";
  import Model from "./Model.svelte";
  import Scene from "./Scene.svelte";
  import FeatureMenu from "./FeatureMenu.svelte";
  import { toolGroups } from "$lib/tools";
  import type { Face } from "$lib/primitives.types";

  let ready = $state(false);
  onMount(async () => {
    let pyodideInit = initPyodide();
    await pyodideInit;
    ready = true;
  });

  // ---- Viewport
  let scene: THREE.Scene = new THREE.Scene();

  let meshData: MeshData | undefined = $state();

  // let mesh: THREE.Mesh | THREE.Group = new THREE.Mesh(
  //   new THREE.BoxGeometry(10, 10, 10),
  // );

  // mesh.material = new THREE.MeshPhysicalMaterial({
  //   color: 0x00ff00,
  // }); // Assigns new material to all meshes
  let model: THREE.Group | undefined = $state();

  let loader = new GLTFLoader();
  // scene.add(mesh);
  $effect(() => {
    if (!meshData) return;
    // TODO: thouroughly destroy/dispose the model
    if (model) scene.remove(model);

    let arrayBuffer = meshData.buffer;

    console.time("parsed model in");
    loader.parse(
      arrayBuffer,
      "",
      (gltf) => {
        gltf.scene.traverse((child) => {
          if (child.isMesh) {
            let face: Face = {
              id: child.name,
              mesh: child,
              proxy: undefined,
            };

            child.userData.face = face;
            child.geometry.computeVertexNormals();
            child.material = new THREE.MeshPhysicalMaterial({
              color: 0x00ff00,
            }); // Assigns new material to all meshes
          }
        });

        model = gltf.scene;

        console.log("Model loaded successfully!");
      },
      (error) => {
        console.error("error occurred while parsing:", error);
      },
    );
    console.timeEnd("parsed model in");
  });

  let toolbars: ToolGroup[][] = [toolGroups];
</script>

<!-- <Viewer {scene} /> -->
<Viewer2>
  <Scene>
    <Model model={model!} />
  </Scene>
</Viewer2>

<ToolBar toolGroups={toolbars.at(-1)!} />

<ScriptEditor bind:meshData />

<FeatureMenu />

<div class="loading-banner" class:ready>
  <span>Loading OpenVDE...</span>
</div>

<style lang="scss">
  @use "../styles/abstracts" as *;

  .loading-banner {
    position: absolute;
    top: 0;
    left: 0;
    width: 100vw;
    height: 100vh;

    display: flex;
    align-items: center;
    justify-content: center;

    background-color: rgba($bg-1, 0.5);
    backdrop-filter: blur(0.5rem);

    opacity: 1;

    transition: 0.2s;
    transition-behavior: allow-discrete;
    &.ready {
      opacity: 0;
      visibility: hidden;
    }
  }
</style>
