<script lang="ts">
  import { initPyodide } from '$lib/pyodide';
  import { onMount } from 'svelte';

  import * as THREE from 'three';
  import ToolBar from './ToolBar.svelte';
  import ScriptEditor from './ScriptEditor.svelte';
  // import type { MeshData, Model } from "$lib/mesh.types";
  import {
    GLTFLoader,
    type GLTF,
  } from 'three/examples/jsm/loaders/GLTFLoader.js';
  import { type ToolGroup } from '../lib/codegen/tools';
  import Viewer2 from '$lib/Viewer2.svelte';
  import Scene from './Scene.svelte';
  import FeatureMenu from './FeatureMenu.svelte';
  import { toolGroups } from '$lib/codegen/tools';
  import ModelViewer from './ModelViewer.svelte';
  import { destroyProxy, exportModel, runScript } from '$lib/exec-bd';
  import { colors } from '$lib/config';
  import { Model, type Face } from '$lib/primitives.svelte';
  import { Binding, studio } from '$lib/codegen/codegen.svelte';
  import { mod } from 'three/tsl';

  let ready = $state(false);
  onMount(async () => {
    let pyodideInit = initPyodide();
    await pyodideInit;
    ready = true;
  });

  // ---- Viewport
  let scene: THREE.Scene = new THREE.Scene();

  // let studio.model = $state(new Model());
  studio.model.binding = new Binding('_model');
  let script = $state(``);

  // ripple effect; each layer of studio.model is caught be effect and elevated
  // TODO; add escape hatches to skip script eval

  $effect(() => {
    if (!studio.model) return;
    if (!script) return;

    console.info('running script');

    let python: string;

    runScript(script).then((p) => {
      console.log('ran script');
      if (!studio.model.binding) {
        studio.model.binding = new Binding('_model');
        studio.symbol['_model'] = studio.model.binding!.toJSON() as Binding;
      }
      studio.model.binding.replaceProxy(p);
      // console.log('rewrote proxy', studio.model.binding.proxyKey)
      studio.symbol['_model'] = studio.model.binding!.toJSON() as Binding; // no harm in redundancy... right?
      // console.log('rewrote proxy', studio.symbol['_studio.model'].proxyKey)

      python = p;
    });

    return async () => {
      console.log('destroying studio.model pyproxy');

      destroyProxy(python);
    };
  });
  let loader = new GLTFLoader();

  $effect(() => {
    // elevates pyproxy to mesh
    console.log('proxy update for model');
    if (!studio.model.binding?.proxyKey) {
      console.warn('no proxy for model, not exporting');
      return;
    }

    console.info('exporting model');

    exportModel(studio.model.binding.proxyKey).then((data) => {
      console.log('exported model');
      // model.three = data;

      console.info('parsing model');

      console.time('parsed model in');
      loader.parse(
        data,
        '',
        (gltf: GLTF) => {
          for (let [i, child] of gltf.scene.children.entries()) {
            // console.log(child);
            if (child instanceof THREE.Mesh) {
              let face: Face = {
                id: child.name,
                model: studio.model,
                mesh: child,
                index: i,
              };

              child.userData.face = face;
              child.geometry.computeVertexNormals();
              child.material = new THREE.MeshPhysicalMaterial({
                color: colors.default,
              }); // Assigns new material to all meshes
            }
          }

          studio.model.three = gltf.scene;
          // scene.add(model.three)
          console.log('Model loaded successfully!');
        },
        (error: any) => {
          console.error('error occurred while parsing:', error);
        },
      );
      console.timeEnd('parsed model in');
    });
  });

  studio.callback = () => {
    exportModel(studio.model.binding.proxyKey).then((data) => {
      console.log('exported model');
      // model.three = data;

      console.info('parsing model');

      console.time('parsed model in');
      loader.parse(
        data,
        '',
        (gltf: GLTF) => {
          for (let [i, child] of gltf.scene.children.entries()) {
            // console.log(child);
            if (child instanceof THREE.Mesh) {
              let face: Face = {
                id: child.name,
                model: studio.model,
                mesh: child,
                index: i,
              };

              child.userData.face = face;
              child.geometry.computeVertexNormals();
              child.material = new THREE.MeshPhysicalMaterial({
                color: colors.default,
              }); // Assigns new material to all meshes
            }
          }

          studio.model.three = gltf.scene;
          // scene.add(model.three)
          console.log('Model loaded successfully!');
        },
        (error: any) => {
          console.error('error occurred while parsing:', error);
        },
      );
      console.timeEnd('parsed model in');
    });
  };

  // $effect(() => {
  //   if (!studio.model) return;
  //   if (!studio.model.data) return;

  //   return () => {
  //     // TODO: tear down studio.model fully
  //     // scene.remove(studio.model.three);
  //   };
  // });

  let toolbars: ToolGroup[][] = [toolGroups];
</script>

<!-- <Viewer {scene} /> -->
<Viewer2>
  <Scene>
    <ModelViewer model={studio.model.three!} />
  </Scene>
</Viewer2>

<ToolBar toolGroups={toolbars.at(-1)!} />

<ScriptEditor bind:scriptData={script} />

<FeatureMenu />

<div class="loading-banner" class:ready>
  <span>Loading OpenVDE...</span>
</div>

<style lang="scss">
  @use '../styles/abstracts' as *;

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
