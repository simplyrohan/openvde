<script lang="ts">
  import { onDestroy, onMount } from 'svelte';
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

  import Viewer from '$lib/Viewer.svelte';
  import Scene from './Scene.svelte';
  import FeatureMenu from '$lib/components/FeatureMenu.svelte';
  import ModelViewer from './ModelViewer.svelte';
  import PlaneViewer from './PlaneViewer.svelte';
  import ToolBar from './ToolBar.svelte';
  import ScriptEditor from './ScriptEditor.svelte';
  import Timeline from './Timeline.svelte';
  import Tabs from '../../Tabs.svelte';
  import LoadingSpinner from './LoadingSpinner.svelte';

  import { exportModel, sessionPath, setupEnv } from '$lib/exec-bd';
  import { defaultLines, defaultMesh } from '$lib/config.svelte';
  import { Binding, Edge, Face, Model, Plane } from '$lib/primitives.svelte';
  import { Studio } from '$lib/codegen/codegen.svelte';
  import type { DraftFeature, Tool } from '$lib/codegen/tools.svelte';
  import { currentProject } from '$lib/project.svelte';
  import { clearSelection, pruneSelection } from '$lib/selected.svelte';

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

    return studio;
  });

  $effect.pre(() => {
    pruneSelection(currentStudio?.bindings ?? []);
  });

  onDestroy(() => clearSelection());

  // todo: cache model regeration per-model
  let entities = $derived.by(async () => {
    if (!currentStudio) return [];
    const bindings = currentStudio.bindings.filter(
      (binding) => binding.proxyKey,
    );
    let es = [];
    for (let binding of bindings) {
      if (binding.proxyKey) es.push(await loadTHREEModel(binding));
    }

    return es;
  });

  async function loadTHREEModel(binding: Binding<Model>) {
    let data = await exportModel(binding.proxyKey!);
    if (!(data instanceof ArrayBuffer)) {
      return new Plane(
        binding,
        new THREE.Plane(new THREE.Vector3(...data.normal), data.constant),
      );
    }
    let model = new Model();
    model.binding = binding;

    // console.log('exported model');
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

        // console.log('Model loaded successfully!');
      },
      (error: ErrorEvent) => {
        console.error('error occurred while parsing:', error);
      },
    );
    console.timeEnd('parsed model in');

    return model;
  }

  let draftFeature: { draft?: DraftFeature<Tool>; boundTo?: Tool } = $state({});

  // lazy load studio on tab switch
  $effect(() => {
    if (!currentStudio) return;

    currentStudio.regenFeatures().catch((e) => {
      throw new Error(e as string);
    });
  });

  let ready = $state(false);
  onMount(async () => {
    await setupEnv();
    ready = true;
  });

  let script = $derived(currentStudio!.exportStudio());

  let loader = new GLTFLoader();

  let toolbars: ToolGroup[][] = [toolGroups];
</script>

{#if !currentStudio}
  <b>Couldn't find studio with that ID</b>
{:else}
  <Viewer>
    <Scene>
      {#await entities then entities}
        {#each entities as entity, index (index)}
          {#if entity}
            {#if entity instanceof Model}
              <ModelViewer model={entity} />
            {:else if entity instanceof Plane}
              <PlaneViewer plane={entity} />
            {:else}
              {console.warn('unknown entity type')}
            {/if}
          {/if}
        {/each}
      {/await}
    </Scene>
  </Viewer>

  <ToolBar toolGroups={toolbars.at(-1)!} bind:draft={draftFeature.draft} />

  <ScriptEditor bind:scriptData={script} studio={currentStudio} />

  {#if draftFeature.draft}
    {#key draftFeature.draft}
      <FeatureMenu
        studio={currentStudio}
        draft={draftFeature.draft}
        boundTo={draftFeature.boundTo}
        onBeforeClose={() => {
          clearSelection();
          draftFeature.draft = undefined;
          draftFeature.boundTo = undefined;
        }}
      />
    {/key}
  {/if}

  <span class="bottom-left">
    <Timeline
      studio={currentStudio}
      bind:draft={draftFeature.draft}
      bind:boundTo={draftFeature.boundTo}
    />

    {#await entities then models}
      <Primitives {models} />
    {/await}
  </span>

  <LoadingSpinner studio={currentStudio} />

  <Tabs />

  <div class="loading-banner" class:ready>
    <span>
      <LoaderCircle /> <span>Loading OpenVDE...</span>
    </span>

    {#if sessionPath == undefined}
      <sub
        >Couldn't connect to local server, installing Pyodide (this will take a while)</sub
      >
    {/if}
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

    flex-direction: column;

    span {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 0.5rem;
    }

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
