<script lang="ts">
  import { initPyodide } from "$lib/pyodide";
  import { onMount } from "svelte";

  import * as THREE from "three";
  import ToolBar from "./ToolBar.svelte";
  import ScriptEditor from "./ScriptEditor.svelte";
  import type { MeshData, Model } from "$lib/mesh.types";
  import { GLTFLoader, type GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
  import { type ToolGroup } from "../lib/tools.types";
  import Viewer2 from "$lib/Viewer2.svelte";
  import Scene from "./Scene.svelte";
  import FeatureMenu from "./FeatureMenu.svelte";
  import { toolGroups } from "$lib/tools";
  import type { Face } from "$lib/primitives.types";
  import ModelViewer from "./ModelViewer.svelte";
  import { destroyProxy, exportModel, runScript } from "$lib/exec-bd";
  import { colors } from "$lib/config";

  let ready = $state(false);
  onMount(async () => {
    let pyodideInit = initPyodide();
    await pyodideInit;
    ready = true;
  });

  // ---- Viewport
  let scene: THREE.Scene = new THREE.Scene();

  let model: Model = $state({});

  // ripple effect; each layer of model is caught be effect and elevated
  // TODO; add escape hatches to skip script eval

  $effect(() => {
    if (!model) return;
    if (!model.script) return;

    console.info("running script");

    let python: string;

    runScript(model.script).then((p) => {
      model.python = p;
      python = p;
    });



    return async () => {
      console.log("destroying model pyproxy");

      destroyProxy(python);
    };
  });

  $effect(() => {
    if (!model) return;
    if (!model.python) return;

    console.info("exporting model");

    exportModel(model.python).then((data) => {
      console.log("exported model");
      model.data = data;
    });
  });

  let loader = new GLTFLoader();
  $effect(() => {
    if (!model) return;
    if (!model.data) return;

    console.info("parsing model");

    console.time("parsed model in");
    console.log(model.data);
    loader.parse(
      model.data,
      "",
      (gltf: GLTF) => {
        gltf.scene.traverse((child: THREE.Object3D) => {
          if (child.isMesh) {
            let face: Face = {
              id: child.name,
              mesh: child,
              proxy: undefined,
            };

            child.userData.face = face;
            child.geometry.computeVertexNormals();
            child.material = new THREE.MeshPhysicalMaterial({
              color: colors.default,
            }); // Assigns new material to all meshes
          }
        });

        model.three = gltf.scene;
        // scene.add(model.three)
        console.log("Model loaded successfully!");
      },
      (error: any) => {
        console.error("error occurred while parsing:", error);
      }
    );
    console.timeEnd("parsed model in");

    return () => {
      // TODO: tear down model fully
      // scene.remove(model.three);
    };
  });

  let toolbars: ToolGroup[][] = [toolGroups];
</script>

<!-- <Viewer {scene} /> -->
<Viewer2>
  <Scene>
    <ModelViewer model={model.three!} />
  </Scene>
</Viewer2>

<ToolBar toolGroups={toolbars.at(-1)!} />

<ScriptEditor bind:scriptData={model.script} />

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
