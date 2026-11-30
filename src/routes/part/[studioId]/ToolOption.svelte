<!-- Popup menu for toolbar -->
<script lang="ts">
  import { type ToolGroup } from '$lib/codegen/tools';
  // import type { ToolDefinition } from "$lib/codegen/tools.svelte";
  import { ChevronUp } from '@lucide/svelte';
  import { Command, DropdownMenu } from 'bits-ui';
  import { backOut } from 'svelte/easing';
  import { fly } from 'svelte/transition';
  import { Tooltip } from 'bits-ui';
  import { DraftFeature, type Tool } from '$lib/codegen/tools.svelte';
  import { Binding } from '$lib/primitives.svelte';

  let {
    toolGroup,
    draft = $bindable(),
  }: { toolGroup: ToolGroup; draft: DraftFeature<Tool> | undefined } = $props();

  let DefaultIcon = $derived(toolGroup.tools[0].icon); // svelte needs a better way to have dynamic components or I'm being stupid, idk

  let isOpen = $state(false);

  let input = $state<HTMLInputElement | null>(null);
</script>

<span class="featurebar-option">
  <Tooltip.Provider>
    <Tooltip.Root delayDuration={200}>
      <Tooltip.Trigger data-feature>
        <DefaultIcon
          onclick={() => {
            draft = new DraftFeature(toolGroup.tools[0], [
              new Binding('model'),
            ]);
          }}
          strokeWidth={1.2}
          absoluteStrokeWidth
        />
      </Tooltip.Trigger>
      <Tooltip.Content sideOffset={24}>
        <span>{toolGroup.tools[0].toolName}</span>
      </Tooltip.Content>
    </Tooltip.Root>
  </Tooltip.Provider>

  {#if toolGroup.tools.length > 1}
    <DropdownMenu.Root bind:open={isOpen}>
      <DropdownMenu.Trigger>
        <ChevronUp strokeWidth={2.5} absoluteStrokeWidth />
      </DropdownMenu.Trigger>
      <DropdownMenu.Content sideOffset={16} preventScroll={false} forceMount>
        {#snippet child({ wrapperProps, props, open })}
          {#if open}
            <div {...wrapperProps}>
              <div
                {...props}
                transition:fly={{
                  duration: 250,
                  y: 100,
                  opacity: -1,
                  easing: backOut,
                }}
              >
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

                          {#each toolGroup.tools as tool (tool.toolName)}
                            {let Icon = tool.icon}
                            <Command.Item
                              onSelect={() => {
                                draft = new DraftFeature(tool, [
                                  new Binding('model'),
                                ]);
                                isOpen = false;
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
              </div>
            </div>
          {/if}
        {/snippet}
      </DropdownMenu.Content></DropdownMenu.Root
    >
  {/if}
</span>

<svelte:window
  onkeydown={(_e) => {
    if (isOpen) {
      input?.focus();
    }
  }}
/>

<style lang="scss">
  @use '../../../styles/abstracts' as *;

  :global {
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
  }
</style>
