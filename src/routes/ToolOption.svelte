<script lang="ts">
  import { Box, ChevronUp, PencilRuler, type LucideIcon } from "@lucide/svelte";
  import {
    Button,
    Command,
    DropdownMenu,
    Toolbar,
    type CommandInputProps,
  } from "bits-ui";
  import type { Component } from "svelte";
  import type { LucideProps } from "@lucide/svelte";

  export interface Tool {
    name: string;
    icon: Component<LucideProps>;
    callback: () => void;
  }

  let { name, tools }: { name: string; tools: Tool[] } = $props();

  let DefaultIcon = $derived(tools[0].icon);

  let isOpen = $state(false);

  // svelte-ignore non_reactive_update
  let input = $state<HTMLInputElement | null>(null);
</script>

<span class="featurebar-option">
  <button data-feature>
    <DefaultIcon
      onclick={tools[0].callback}
      strokeWidth={1.2}
      absoluteStrokeWidth
    />
  </button>

  {#if tools.length > 1}
    <DropdownMenu.Root bind:open={isOpen}>
      <DropdownMenu.Trigger>
        <ChevronUp strokeWidth={2.5} absoluteStrokeWidth />
      </DropdownMenu.Trigger>
      <DropdownMenu.Content sideOffset={16} preventScroll={false}>
        <Command.Root>
          <Command.Input
            placeholder="Search for {name.toLowerCase()}..."
            bind:ref={input}
          />
          <Command.List>
            <Command.Viewport>
              <Command.Group>
                <Command.GroupHeading>
                  <hr />
                  <span>{name}</span>
                  <hr />
                </Command.GroupHeading>
                <Command.GroupItems>
                  <Command.Empty
                    ><span class="secondary"
                      >No matching {name.toLowerCase()}</span
                    ></Command.Empty
                  >

                  {#each tools as { name, icon: Icon, callback }}
                    <Command.Item onSelect={callback}>
                      <Icon strokeWidth={1.2} absoluteStrokeWidth />
                      <span>{name}</span>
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
  @use "../styles/abstracts" as *;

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
