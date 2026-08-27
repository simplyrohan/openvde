<script lang="ts">
  import 'svelte-highlight/themes/base.css';
  import 'svelte-highlight/themes/github-dark.css';
  import { HighlightEditable } from 'svelte-highlight';
  import python from 'svelte-highlight/languages/python';
  // import { runScript } from "$lib/exec-bd";

  import exampleCode from './example.py?raw';

  let { scriptData = $bindable() } = $props();

  let code = $state(exampleCode);
</script>

<div class="script-editor">
  <HighlightEditable
    language={python}
    bind:code
    style="--shl-bg: transparent;"
    class="code-editor"
  />

  <button
    class="primary"
    onclick={async () => {
      // meshData = await execBD(code);
      scriptData = code;
    }}>Evaluate</button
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
