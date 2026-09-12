<script lang="ts">
  import { goto } from '$app/navigation';
  import { resolve } from '$app/paths';
  import { page } from '$app/state';
  import { Studio } from '$lib/codegen/codegen.svelte';
  import { currentProject } from '$lib/project.svelte';
  import { Plus } from '@lucide/svelte';

  let activeIndex = $derived(
    currentProject.project?.studios.findIndex(
      (studio) => studio.id == page.params.studioId,
    ),
  );
</script>

<div class="tabs" style="--active: {activeIndex};">
  <span class="tab-container">
    {#each currentProject.project?.studios as studio (studio.id)}
      <button
        class="tab"
        class:active={studio.id === page.params.studioId}
        onclick={async () => {
          await goto(resolve(`/part/${studio.id}`, {}));
        }}
        >{studio.projectName}
      </button>
    {/each}
  </span>

  <span class="vr"></span>
  <button
    class="icon-button"
    onclick={async () => {
      let name = prompt('Enter file name:');
      if (!name) return;
      let handle = await currentProject.project?.dirHandle?.getFileHandle(
        `${name}.py`,
        { create: true },
      );

      if (!handle) {
        console.warn('no handle');
        return;
      }

      currentProject.project?.studios.push(Studio.fromCode('', handle));
    }}
  >
    <Plus />
  </button>
</div>

<style lang="scss">
  @use '../styles/abstracts' as *;
  @use '../styles/widgets' as widgets;

  $button-size: 5rem;

  .tabs {
    @include widgets.overlay();
    padding: 0.25rem;

    top: 2rem;
    left: 2rem;

    border-radius: $radius-lg;

    font-weight: 400;
  }
  .tabs,
  .tab-container {
    display: flex;
    flex-direction: row;
    gap: 0.25rem;
    align-items: center;
  }

  .tab-container {
    padding: 0;

    &:before {
      content: '';

      z-index: -1;

      background-color: $blue-soft;

      height: calc(100% - 0.5rem);
      width: $button-size;

      @include widgets.hairline-border();
      border-radius: 0.75rem;

      position: absolute;
      top: 50%;
      bottom: 50%;
      transition-duration: 0.3s;
      transition-timing-function: $bounce-transition;
      transform: translateX(calc(var(--active) * ($button-size + 0.25rem)))
        translateY(-50%);
    }
  }

  .tab {
    padding: 0.75rem;
    border-radius: $radius-md;

    padding: 0.5rem;

    width: $button-size;

    // &.active {
    //   font-weight: 500;
    // }
  }
</style>
