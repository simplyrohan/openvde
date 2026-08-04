<!-- Generic three.js viewport -->
<script lang="ts">
  import { onMount } from "svelte";

  import * as THREE from "three";
  import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";

  let viewport: HTMLDivElement | undefined;
  let canvas: HTMLCanvasElement | undefined;

  let viewWidth: number = $state(0);
  let viewHeight: number = $state(0);

  let camera: THREE.PerspectiveCamera;
  let renderer: THREE.WebGLRenderer;

  let controls: OrbitControls;

  let { scene }: { scene: THREE.Scene } = $props();

  // canvas size
  $effect(() => {
    if (!viewWidth || !viewHeight) return;

    camera.aspect = viewWidth / viewHeight;
    camera.updateProjectionMatrix();

    renderer.setSize(viewWidth, viewHeight);
  });

  function resize() {
    if (!viewport) return;

    if (
      viewport.clientWidth === viewWidth &&
      viewport.clientHeight === viewHeight
    )
      return;
    if (viewport.clientWidth === 0 && viewport.clientHeight === 0) return;

    viewWidth = viewport.clientWidth;
    viewHeight = viewport.clientHeight;
  }

  onMount(() => {
    if (!viewport) return;

    viewWidth = viewport.clientWidth;
    viewHeight = viewport.clientHeight;
    // ---- Camera
    camera = new THREE.PerspectiveCamera(75, viewWidth / viewHeight);
    camera.position.x = 150;
    camera.position.y = 150;
    camera.position.z = 150;

    // ---- Renderer
    renderer = new THREE.WebGLRenderer({
      antialias: true,
      canvas: canvas,
      alpha: true,
    });
    renderer.setClearColor(0xffffff, 0);
    renderer.setSize(viewWidth, viewHeight);

    // ---- Controls
    controls = new OrbitControls(camera, canvas);

    // ---- Lighting
    const spotLight = new THREE.DirectionalLight(0xffffff, 1.25);
    spotLight.position.set(100, 100, 100);

    const ambientLight = new THREE.AmbientLight(0xffffff);
    ambientLight.position.set(0, 0, 0);
    ambientLight.intensity = 1;

    scene.add(spotLight);
    scene.add(ambientLight);


    // Three.js main loop
    (function animate() {
      resize();
      requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    })();

    console.log("viewer initialized");
  });
</script>

<div class="viewer" bind:this={viewport}>
  <canvas bind:this={canvas}></canvas>
</div>

<style lang="scss">
  .viewer {
    height: 100vh;
    margin: 0;
    padding: 0;
  }
</style>
