<script lang="ts">
  import { onMount } from 'svelte';
  import { goto } from '$app/navigation';
  import { page } from '$app/state';
  import { resolve } from '$app/paths';

  import * as THREE from 'three';
  import {
    GLTFLoader,
    type GLTF,
  } from 'three/examples/jsm/loaders/GLTFLoader.js';
  import {
    LineSegments2,
    LineSegmentsGeometry,
  } from 'three/examples/jsm/Addons.js';

  import { type ToolGroup } from '$lib/codegen/tools';
  import { toolGroups } from '$lib/codegen/tools';

  import Viewer2 from '$lib/Viewer2.svelte';
  import Scene from './Scene.svelte';
  import FeatureMenu from '$lib/components/FeatureMenu.svelte';
  import ModelViewer from './ModelViewer.svelte';
  import ToolBar from './ToolBar.svelte';
  import ScriptEditor from './ScriptEditor.svelte';
  import Timeline from './Timeline.svelte';
  import Tabs from '../../Tabs.svelte';
  import LoadingSpinner from './LoadingSpinner.svelte';

  import { exportModel, setupEnv } from '$lib/exec-bd';
  import { defaultLines, defaultMesh } from '$lib/config.svelte';
  import {
    Binding,
    Edge,
    Face,
    Model,
    type ShallowBinding,
  } from '$lib/primitives.svelte';
  import { Studio } from '$lib/codegen/codegen.svelte';
  import { selected } from '$lib/selected.svelte';
  import type { DraftFeature, Tool } from '$lib/codegen/tools.svelte';
  import { currentProject } from '$lib/project.svelte';

  import { LoaderCircle } from '@lucide/svelte';
  import Primitives from './Primitives.svelte';

  let currentStudio: Studio | undefined = $derived.by(() => {
    let studio = currentProject.project?.studios.find(
      (s) => s.id === page.params.studioId,
    );

    if (!studio) {
      goto(resolve('/', {})).catch(() => {});
      return undefined;
    }

    // todo: holy jank, consolidate into studio/model. this should be an effect
    studio.callback = loadTHREEModel;

    return studio;
  });

  async function loadTHREEModel(binding: Binding<any>) {
    // if (!binding || !binding.proxyKey) return undefined;

    let model = new Model();
    model.binding = binding;
    // if (!currentStudio) return; // maybe throw error idk

    // if (!currentStudio.model.binding || !currentStudio.model.binding.proxyKey) {
    //   throw new Error(
    //     'Studio model needs to be generated before export callback is called',
    //   );
    // }
    // let data = await exportModel(currentStudio.model.binding.proxyKey);
    let data = await exportModel(binding.proxyKey!);

    // .then((data) => {
    console.log('exported model');

    // model.three = data;

    console.info('parsing model');

    console.time('parsed model in');
    loader.parse(
      data,
      '',
      (gltf: GLTF) => {
        model.threeChildren = []; // todo: destroy them somehow?

        let faceCount = 0;
        let edgeCount = 0;
        for (let child of gltf.scene.children) {
          if (child instanceof THREE.Mesh) {
            let face = new Face(child.name, model, child, faceCount);

            child.userData.face = face;
            (child.geometry as THREE.BufferGeometry).computeVertexNormals();
            child.material = defaultMesh;
            child.renderOrder = 0;

            model.threeChildren.push(face);

            faceCount++;
          } else if (child instanceof THREE.LineSegments) {
            // typescript tomfoolery, ignore
            const ls = child as THREE.LineSegments<
              THREE.BufferGeometry,
              THREE.Material | THREE.Material[],
              THREE.Object3DEventMap
            >;
            const geometry = new LineSegmentsGeometry().fromLineSegments(ls);
            const line = new LineSegments2(geometry, defaultLines);

            let edge = new Edge(child.name, model, line, edgeCount);
            line.userData.edge = edge;
            line.renderOrder = 2;
            model.threeChildren.push(edge);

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

    return model;
  }

  let draftFeature: { draft?: DraftFeature<any>; boundTo?: Tool<any> } = $state({});

  // lazy load studio on tab switch
  // $effect(() => {
  //   if (!currentStudio) return;

  //   if (!currentStudio.model.binding) {
  //     currentStudio.regenFeatures().catch((e) => {
  //       throw new Error(e as string);
  //     });
  //   }
  // });

  let ready = $state(false);
  onMount(async () => {
    await setupEnv();
    ready = true;
  });

  let script = $derived(currentStudio!.exportStudio());

  let loader = new GLTFLoader();
  // $effect(() => {
  //   if (!currentStudio) return;

  //   // elevates pyproxy to mesh
  //   console.log('proxy update for model');
  //   if (!currentStudio.model.binding?.proxyKey) {
  //     console.warn('no proxy for model, not exporting');
  //     return;
  //   }

  //   console.info('exporting model');

  //   if (currentStudio.callback)
  //     currentStudio.callback().catch((e) => {
  //       throw new Error(e as string);
  //     });
  // });

  // clear selected on model change
  // $effect(() => {
  //   if (!currentStudio) return;

  //   currentStudio.model.threeChildren; // eslint-disable-line @typescript-eslint/no-unused-expressions

  //   console.log('clearing selected faces');
  //   selected.faces = [];
  //   selected.edges = [];
  // });

  let toolbars: ToolGroup[][] = [toolGroups];
</script>

{#if !currentStudio}
  <b>Couldn't find studio with that ID</b>
{:else}
  <Viewer2>
    <Scene>
      {#await currentStudio.entities then entities}
        {#each entities as entity}
          {#if entity}
            {#if entity instanceof Model}
              <ModelViewer model={entity.threeChildren} />
            {:else}
              {console.warn('unknown entity type')}
            {/if}
          {/if}
        {/each}
      {/await}
    </Scene>
  </Viewer2>

  <ToolBar toolGroups={toolbars.at(-1)!} bind:draft={draftFeature.draft} />

  <ScriptEditor bind:scriptData={script} studio={currentStudio} />

  {#if draftFeature.draft}
    <FeatureMenu
      studio={currentStudio}
      draft={draftFeature.draft}
      boundTo={draftFeature.boundTo}
      onBeforeClose={() => {
        draftFeature.draft = undefined;
        draftFeature.boundTo = undefined;
      }}
    />
  {/if}

  <span class="bottom-left">
    <Timeline
      studio={currentStudio}
      bind:draft={draftFeature.draft}
      bind:boundTo={draftFeature.boundTo}
    />

    <Primitives bindings={currentStudio.bindings} />
  </span>

  <LoadingSpinner studio={currentStudio} />

  <Tabs />

  <div class="loading-banner" class:ready>
    <LoaderCircle /> <span>Loading OpenVDE...</span>
  </div>
{/if}

<style lang="scss">
  @use '../../../styles/abstracts' as *;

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

  .bottom-left {
    position: absolute;
    bottom: 2rem;
    left: 2rem;

    display: flex;

    gap: 1rem;
  }
</style>
