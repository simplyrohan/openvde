import { Box, Pencil, PencilRuler, type LucideProps } from "@lucide/svelte";
import type { Component } from "svelte";
import { z } from "zod";

export interface ToolStatics<
  Schema extends z.ZodObject<any> = z.ZodObject<any>,
> {
  new (): Tool<Schema>;
  toolName: string;
  icon: Component<LucideProps>;

  parameterSchema: Schema;
}

export interface ToolClass<
  Schema extends z.ZodObject<any> = z.ZodObject<any>,
> extends ToolStatics<Schema> {
  new (): Tool<Schema>;
}

export function staticImplements<T>() {
  return <U extends T>(constructor: U) => constructor;
}

export abstract class Tool<Schema extends z.ZodObject<any> = z.ZodObject<any>> {
  parameters: Partial<z.infer<Schema>> = {};

  get parameterSchema(): Schema {
    return (this.constructor as ToolStatics<Schema>).parameterSchema;
  }

  abstract callback(): unknown | Promise<unknown>;
}

export interface ToolGroup {
  name: string;
  tools: ToolClass[];
}
