<script lang="ts">
  import 'svelte-highlight/themes/base.css';
  import 'svelte-highlight/themes/github-dark.css';
  import { HighlightEditable } from 'svelte-highlight';
  import python from 'svelte-highlight/languages/python';
  // import { runScript } from "$lib/exec-bd";

  import { Studio, studio } from '$lib/codegen/codegen.svelte';

  let { scriptData = $bindable() }: { scriptData: string } = $props();

  // let code = $state(exampleCode);
</script>

<div class="script-editor">
  <HighlightEditable
  // <Highlight
    language={python}
    style="--shl-bg: transparent;"
    class="code-editor"
    bind:code={scriptData}
    oninput={async () => {
      // let tempStudio = Studio.fromCode(scriptData);
      // // todo: clear old symbols
      // studio.symbol = tempStudio.symbol;

      // studio.timeline.items = tempStudio.timeline.items;
      // studio.timeline.index = tempStudio.timeline.index;
      await studio.fromCode(scriptData);
    }}
  />

  <!-- <button
    class="primary"
    onclick={async () => {
      // meshData = await execBD(code);
      scriptData = code;
    }}>Evaluate</button
  > -->

  <button
    class="primary"
    onclick={() => {
      console.log(studio.exportStudio());
    }}>Export</button
  >
</div>

<style lang="scss">
  @use '../styles/abstracts' as *;

  .script-editor {
    position: fixed;
    top: 50%;
    transform: translateY(-50%);
    right: 2rem;
    padding: 0.5rem;

    background-color: rgba($bg-2, 0.6);
    backdrop-filter: blur(2rem);

    border: $hairline 0.75px solid;
    border-radius: $radius-xl;

    height: calc(100vh - 4rem);

    display: flex;
    flex-direction: column;
    justify-content: space-between;

    width: 22rem;
  }
</style>
