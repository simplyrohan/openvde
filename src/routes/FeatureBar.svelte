<script lang="ts">
  import { PencilRuler } from "@lucide/svelte";
  import { Button, DropdownMenu, Toolbar } from "bits-ui";
</script>

<Toolbar.Root
  style="position: fixed; 
  left: 50%;
  transform: translateX(-50%); bottom: 2rem;"
>
  <Toolbar.Group>
    <Toolbar.GroupItem>
      <DropdownMenu.Root>
        <DropdownMenu.Trigger>
          <PencilRuler />
        </DropdownMenu.Trigger>
        <DropdownMenu.Portal>
          <DropdownMenu.Content>
            <DropdownMenu.Group>
              <DropdownMenu.GroupHeading>Sketching</DropdownMenu.GroupHeading>
              <DropdownMenu.Item>
                <PencilRuler />
                <span>Sketch</span>
              </DropdownMenu.Item>
              <DropdownMenu.Item>
                <PencilRuler />
                <span>Draw</span>
              </DropdownMenu.Item>
            </DropdownMenu.Group>

            <DropdownMenu.Item />
            <DropdownMenu.CheckboxItem />
          </DropdownMenu.Content>
        </DropdownMenu.Portal>
      </DropdownMenu.Root>
    </Toolbar.GroupItem>
  </Toolbar.Group>
  <!--  <Toolbar.Link />
  <Toolbar.Button /> -->
</Toolbar.Root>
