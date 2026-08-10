<script lang="ts">
  interface Feature {
    
  }

  let { timeline }: { timeline: Feature[] } = $props();
</script>

<div class="sidebar">
    {#each timeline as feature}
    <span></span>
    {/each}
</div>
