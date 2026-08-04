<script lang="ts">
  import { Box, ChevronUp, PencilRuler } from "@lucide/svelte";
  import { Button, DropdownMenu, Toolbar } from "bits-ui";
</script>

<div class="featurebar">
  <span class="featurebar-option">
    <button data-feature="sketch">
      <PencilRuler strokeWidth={1.2} absoluteStrokeWidth />
    </button>
    <DropdownMenu.Root>
      <DropdownMenu.Trigger>
        <ChevronUp strokeWidth={2.5} absoluteStrokeWidth />
      </DropdownMenu.Trigger>
      <DropdownMenu.Content sideOffset={16}>
        <DropdownMenu.Group>
          <DropdownMenu.GroupHeading>Sketching</DropdownMenu.GroupHeading>
          <DropdownMenu.Item>
            <button>
              <PencilRuler />
              <span>Sketch</span>
            </button>
          </DropdownMenu.Item>
          <DropdownMenu.Item>
            <button>
              <PencilRuler />
              <span>Draw</span>
            </button>
          </DropdownMenu.Item>
        </DropdownMenu.Group>
      </DropdownMenu.Content>
    </DropdownMenu.Root>
  </span>

  <span class="featurebar-option">
    <button data-feature="extrude">
      <Box strokeWidth={1.2} absoluteStrokeWidth />
    </button>
    <DropdownMenu.Root>
      <DropdownMenu.Trigger>
        <ChevronUp strokeWidth={2.5} absoluteStrokeWidth />
      </DropdownMenu.Trigger>
      <DropdownMenu.Content sideOffset={16}>
        <DropdownMenu.Group>
          <DropdownMenu.GroupHeading>Sketching</DropdownMenu.GroupHeading>
          <DropdownMenu.Item>
            <button>
              <PencilRuler />
              <span>Sketch</span>
            </button>
          </DropdownMenu.Item>
          <DropdownMenu.Item>
            <button>
              <PencilRuler />
              <span>Draw</span>
            </button>
          </DropdownMenu.Item>
        </DropdownMenu.Group>
      </DropdownMenu.Content>
    </DropdownMenu.Root>
  </span>
</div>

<style lang="scss">
  @use "../styles/abstracts" as *;
  .featurebar {
    position: fixed;
    left: 50%;
    transform: translateX(-50%);
    bottom: 2rem;
    padding: 0.5rem;

    background-color: rgba($bg-2, 0.6);
    backdrop-filter: blur(2rem);

    border: $hairline 0.75px solid;
    border-radius: $radius-xl;

    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: center;

    gap: 0.5rem;

    .featurebar-option {
      display: flex;
      flex-direction: row;
      gap: 0;
      padding: 0;

      [data-feature] {
        padding: 0.5rem;
        border-radius: $radius-xl - 0.5rem;

        font-size: 2rem;

        &:hover {
          background-color: rgba($bg-3, 0.6);
        }
      }
    }
  }

  // [data-toolbar-root],
  // [data-toolbar-group] {
  // }

  // [data-toolbar-item] {
  //   background-color: transparent;
</style>
