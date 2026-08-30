<script lang="ts">
  import { createDraftContext } from '$lib/featureMenu.svelte';
  import { type ToolGroup } from '$lib/codegen/tools';
  // import type { ToolDefinition } from "$lib/codegen/tools.svelte";
  import { ChevronUp } from '@lucide/svelte';
  import { Command, DropdownMenu } from 'bits-ui';

  let { toolGroup }: { toolGroup: ToolGroup } = $props();

  let DefaultIcon = $derived(toolGroup.tools[0].icon); // svelte needs a better way to have dynamic components or I'm being stupid, idk

  let isOpen = $state(false);

  // svelte-ignore non_reactive_update
  let input = $state<HTMLInputElement | null>(null);
</script>

<span class="featurebar-option">
  <button data-feature>
    <DefaultIcon
      onclick={() => {
        createDraftContext(toolGroup.tools[0]);
      }}
      strokeWidth={1.2}
      absoluteStrokeWidth
    />
  </button>

  {#if toolGroup.tools.length > 1}
    <DropdownMenu.Root bind:open={isOpen}>
      <DropdownMenu.Trigger>
        <ChevronUp strokeWidth={2.5} absoluteStrokeWidth />
      </DropdownMenu.Trigger>
      <DropdownMenu.Content sideOffset={16} preventScroll={false}>
        <Command.Root>
          <Command.Input
            placeholder="Search for {toolGroup.name.toLowerCase()}..."
            bind:ref={input}
          />
          <Command.List>
            <Command.Viewport>
              <Command.Group>
                <Command.GroupHeading>
                  <hr />
                  <span>{toolGroup.name}</span>
                  <hr />
                </Command.GroupHeading>
                <Command.GroupItems>
                  <Command.Empty
                    ><span class="secondary"
                      >No matching {toolGroup.name.toLowerCase()}</span
                    ></Command.Empty
                  >

                  {#each toolGroup.tools as tool}
                    {let Icon = tool.icon}
                    <Command.Item
                      onSelect={() => {
                        createDraftContext(tool);
                      }}
                    >
                      <Icon strokeWidth={1.2} absoluteStrokeWidth />
                      <span>{tool.toolName}</span>
                    </Command.Item>
                  {/each}
                </Command.GroupItems>
              </Command.Group>
              <Command.Separator />
            </Command.Viewport>
          </Command.List>
        </Command.Root>
      </DropdownMenu.Content></DropdownMenu.Root
    >
  {/if}
</span>

<svelte:window
  onkeydown={(e) => {
    if (isOpen) {
      input?.focus();
    }
  }}
/>

<style lang="scss">
  @use '../styles/abstracts' as *;

  .featurebar-option {
    display: flex;
    flex-direction: row;
    gap: 0;
    padding: 0;

    [data-feature] {
      padding: 0.5rem;
      border-radius: $radius-md;

      font-size: 2rem;

      &:hover {
        background-color: rgba($bg-3, 0.6);
      }
    }
  }
</style>
