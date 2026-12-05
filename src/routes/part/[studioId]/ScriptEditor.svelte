<script lang="ts">
  import 'svelte-highlight/themes/base.css';
  import 'svelte-highlight/themes/github-dark.css';
  import { HighlightEditable } from 'svelte-highlight';
  import python from 'svelte-highlight/languages/python';

  import { Studio } from '$lib/codegen/codegen.svelte';

  let {
    scriptData = $bindable(),
    studio,
  }: { scriptData: string; studio: Studio } = $props();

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
      let tempStudio;
      try {
        tempStudio = Studio.fromCode(scriptData, studio.fileHandle);
      } catch (e) {
        errorState = true;
        console.error(e);
        return;
      }

      errorState = false;

      // only if it loaded successfully
      await tempStudio.ready;
      studio.globals = tempStudio.globals;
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
</div>

<style lang="scss">
  @use '../../../styles/abstracts' as *;
  @use '../../../styles/widgets' as widgets;

  .script-editor {
    @include widgets.overlay();

    top: 50%;
    transform: translateY(-50%);
    right: 2rem;
    padding: 0.5rem;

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

        transition: outline-color 0.2s ease-in-out;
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
