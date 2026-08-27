<!-- Generic three.js viewport -->
<script lang="ts">
  import { onMount } from 'svelte';

  import * as THREE from 'three';
  import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

  let viewport: HTMLDivElement | undefined;
  let canvas: HTMLCanvasElement | undefined;

  let viewWidth: number = $state(0);
  let viewHeight: number = $state(0);

  let camera: THREE.OrthographicCamera;
  let renderer: THREE.WebGLRenderer;

  let controls: OrbitControls;

  let { scene }: { scene: THREE.Scene } = $props();

  // canvas size
  $effect(() => {
    if (!viewWidth || !viewHeight) return;

    let aspect = viewWidth / viewHeight;
    let d = 50; // Controls the view zoom scale

    camera.left = -d * aspect;
    camera.right = d * aspect;
    camera.top = d;
    camera.bottom = -d;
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

    let aspect = viewWidth / viewHeight;
    let d = 50; // Controls the view zoom scale

    // ---- Camera
    camera = new THREE.OrthographicCamera(
      -d * aspect,
      d * aspect,
      d,
      -d,
      1,
      1000,
    );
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
    const spotLight = new THREE.DirectionalLight(0xffffff, 0.8);
    camera.add(spotLight);
    scene.add(camera);

    spotLight.position.set(100, 100, 100);

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.4);
    scene.add(ambientLight);
    // ambientLight.position.set(0, 0, 0);
    // ambientLight.intensity = 1;

    // Three.js main loop
    (function animate() {
      resize();
      requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    })();

    console.log('viewer initialized');
  });

  let mouseDownPos = [0, 0];
</script>

<!-- svelte-ignore a11y_click_events_have_key_events -->
<!-- svelte-ignore a11y_no_static_element_interactions -->
<div
  class="viewer"
  bind:this={viewport}
  onmousedown={(event) => {
    mouseDownPos = [event.offsetX, event.offsetY];
  }}
  onmouseup={(event) => {
    if (
      Math.abs(event.offsetX - mouseDownPos[0]) > 8 &&
      Math.abs(event.offsetY - mouseDownPos[1]) > 8
    ) {
      // viewer movement
      return;
    }

    let raycaster = new THREE.Raycaster();
    let cursor = new THREE.Vector2(
      (event.offsetX / viewWidth) * 2 - 1,
      -(event.offsetY / viewHeight) * 2 + 1,
    );
    raycaster.setFromCamera(cursor, camera);

    let intersects = raycaster.intersectObjects(scene.children, true);

    if (intersects.length > 0) {
      let mesh = intersects[0].object as THREE.Mesh;

      if (mesh.material.color.getHex() == 0xff0000) {
        mesh.material.color.set(0x00ff00);
      } else {
        mesh.material.color.set(0xff0000);
      }
    }
  }}
>
  <canvas bind:this={canvas}></canvas>
</div>

<style lang="scss">
  .viewer {
    height: 100vh;
    margin: 0;
    padding: 0;
  }
</style>
