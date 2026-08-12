import { z } from "zod";
import type { Tool } from "$lib/tools.types";

export let currentFeature: { feature?: Tool } = $state({
  feature: undefined,
});
