<script lang="ts">
  import 'svelte-highlight/themes/base.css';
  import 'svelte-highlight/themes/github-dark.css';
  import { HighlightEditable } from 'svelte-highlight';
  import python from 'svelte-highlight/languages/python';
  // import { runScript } from "$lib/exec-bd";

  import { Studio, studio } from '$lib/codegen/codegen.svelte';

  let { scriptData = $bindable() }: { scriptData: string } = $props();

  // let code = $state(exampleCode);
  //
  let errorState = $state(false);
</script>

<div class="script-editor">
  <HighlightEditable
    language={python}
    style="--shl-bg: transparent; --border-radius: 0.75rem"
    class="code-editor {errorState ? 'error' : ''}"
    bind:code={scriptData}
    oninput={async () => {
      // is creating studios expensive?
      // if so we should make this a more direct update
      let tempStudio = new Studio();

      try {
        await tempStudio.fromCode(scriptData);
      } catch (e) {
        errorState = true;
        console.error(e);
        return;
      }

      errorState = false;

      // only if it loaded successfully
      studio.symbol = tempStudio.symbol;
      studio.timeline.items = tempStudio.timeline.items;
      studio.timeline.index = tempStudio.timeline.index;

      await studio.regenFeatures();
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

    :global {
      code:focus {
        outline: none;
      }

      .code-editor {
        outline-offset: 2px;
        border-radius: $radius-lg;

        transition: outline-color 0.2s ease-in-out
      }
      .code-editor:has(code:focus) {
        outline: 1px solid $blue-soft;
      }

      .code-editor.error {
        outline: 1px solid $red !important; // im sorry
      }
    }
  }
</style>
