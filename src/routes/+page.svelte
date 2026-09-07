<script lang="ts">
  import { initPyodide } from '$lib/pyodide';
  import { onMount } from 'svelte';

  import * as THREE from 'three';
  import ToolBar from './ToolBar.svelte';
  import ScriptEditor from './ScriptEditor.svelte';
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
  import { destroyProxy, exportModel } from '$lib/exec-bd';
  import { colors, defaultLines, defaultMesh } from '$lib/config.svelte';
  import { Model, type Edge, type Face } from '$lib/primitives.svelte';
  import { Binding, studio } from '$lib/codegen/codegen.svelte';
  import { mod } from 'three/tsl';
  import { selected } from './selected.svelte';
  import Timeline from './Timeline.svelte';

  import exampleCode from '$lib/codegen/tools/example.py?raw';
  import { Feature } from '$lib/codegen/tools.svelte';
  import { scriptTool } from '$lib/codegen/tools/script';
  import LoadingSpinner from './LoadingSpinner.svelte';
  import {
    LineSegments2,
    LineSegmentsGeometry,
  } from 'three/examples/jsm/Addons.js';
  import { LoaderCircle } from '@lucide/svelte';

  let ready = $state(false);
  onMount(async () => {
    let pyodideInit = initPyodide();
    await pyodideInit;
    ready = true;

    // studio.timeline.items.push(
    //   new Feature(scriptTool, { script: exampleCode }),
    // );
  });

  let script = $state(``);
  $effect(() => {
    // TODO: deep reactivity with binding revisions/proxies
    studio.timeline; // eslint-disable-line @typescript-eslint/no-unused-expressions
    studio.symbol; // eslint-disable-line @typescript-eslint/no-unused-expressions
    script = studio.exportStudio();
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

    if (studio.callback) studio.callback();
  });

  // todo: holy jank, consolidate into studio/model. this should be an effect
  studio.callback = () => {
    exportModel(studio.model.binding!.proxyKey!)
      .then((data) => {
        console.log('exported model');
        // model.three = data;

        console.info('parsing model');

        console.time('parsed model in');
        loader.parse(
          data,
          '',
          (gltf: GLTF) => {
            studio.model.threeChildren = []; // todo: destroy them somehow?

            let faceCount = 0;
            let edgeCount = 0;
            for (let [_i, child] of gltf.scene.children.entries()) {
              if (child instanceof THREE.Mesh) {
                let face: Face = $state({
                  type: 'face',
                  id: child.name,
                  model: studio.model,
                  mesh: child,
                  index: faceCount,
                  selected: false,
                  hovered: false,
                });

                child.userData.face = face;
                (child.geometry as THREE.BufferGeometry).computeVertexNormals();
                child.material = defaultMesh;
                child.renderOrder = 0;

                studio.model.threeChildren.push(face);

                faceCount++;
              } else if (child instanceof THREE.LineSegments) {
                const geometry = new LineSegmentsGeometry().fromLineSegments(
                  child,
                );
                const line = new LineSegments2(geometry, defaultLines);

                let edge: Edge = $state({
                  type: 'edge',
                  id: child.name,
                  model: studio.model,
                  edge: line,
                  index: edgeCount,
                  selected: false,
                  hovered: false,
                });
                line.userData.edge = edge;
                line.renderOrder = 2;
                studio.model.threeChildren.push(edge);

                edgeCount++;
              } else {
                console.warn('unknown/uncaught three.js object type', child);
              }
            }

            // studio.model.three = gltf.scene;
            // scene.add(model.three)
            console.log('Model loaded successfully!');
          },
          (error: ErrorEvent) => {
            console.error('error occurred while parsing:', error);
          },
        );
        console.timeEnd('parsed model in');
      })
      .catch(() => {});
  };

  // clear selected on model change
  $effect(() => {
    studio.model.threeChildren; // eslint-disable-line @typescript-eslint/no-unused-expressions

    console.log('clearing selected faces');
    selected.faces = [];
  });

  let toolbars: ToolGroup[][] = [toolGroups];
</script>

<!-- <Viewer {scene} /> -->
<Viewer2>
  <Scene>
    <ModelViewer model={studio.model.threeChildren} />
  </Scene>
</Viewer2>

<ToolBar toolGroups={toolbars.at(-1)!} />

<ScriptEditor bind:scriptData={script} />

<FeatureMenu />

<Timeline />

<LoadingSpinner />

<div class="loading-banner" class:ready>
  <LoaderCircle /> <span>Loading OpenVDE...</span>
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
    gap: 0.5rem;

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
