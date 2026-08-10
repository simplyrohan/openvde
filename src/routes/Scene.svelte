<script>
  import { T } from "@threlte/core";
  import { OrbitControls, interactivity } from "@threlte/extras";

  interactivity();

  let { children } = $props();
</script>

<T.OrthographicCamera makeDefault position={[150, 150, 150]} zoom={1}>
  <OrbitControls />
  <T.DirectionalLight color={0xffffff} intensity={1} />
</T.OrthographicCamera>

<T.AmbientLight color={0xfffff} intensity={0.4} />
{@render children?.()}
