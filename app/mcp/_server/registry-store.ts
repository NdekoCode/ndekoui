import { env } from 'cloudflare:workers';
import { z } from 'zod';

import designSystem from '@/docs/DESIGN-SYSTEM.md';
import registry from '@/registry.json';

/*
 * The list of items and the design system are part of the Worker. The source of an item is read from
 * the files of the site, one item at a time.
 */

const registryFileSchema = z.object({
  path: z.string(),
  type: z.string(),
  target: z.string().optional(),
  content: z.string().optional(),
});

const registryItemSchema = z.object({
  name: z.string(),
  type: z.string(),
  title: z.string().optional(),
  description: z.string().optional(),
  categories: z.array(z.string()).optional(),
  dependencies: z.array(z.string()).optional(),
  devDependencies: z.array(z.string()).optional(),
  registryDependencies: z.array(z.string()).optional(),
  files: z.array(registryFileSchema).optional(),
  cssVars: z.record(z.string(), z.record(z.string(), z.string())).optional(),
  css: z.record(z.string(), z.unknown()).optional(),
});

const registryIndexSchema = z.object({
  items: z.array(registryItemSchema),
});

export type RegistryFile = z.infer<typeof registryFileSchema>;

export type RegistryItem = z.infer<typeof registryItemSchema>;

/** The binding only looks at the path; the host is there to make a full address. */
const ASSETS_ORIGIN = 'https://assets.local';

const REGISTRY_INDEX = registryIndexSchema.parse(registry);

/** Every item of the registry, without file contents. */
export async function loadRegistryIndex() {
  return REGISTRY_INDEX.items;
}

/** One built item with the source of its files. Callers pass a name taken from the index, never raw input. */
export async function loadRegistryItem(name: string) {
  const address = `${ASSETS_ORIGIN}/r/${name}.json`;
  const response = await env.ASSETS.fetch(address);
  if (!response.ok) {
    throw new Error(`${address} answered ${response.status}`);
  }
  const built: unknown = await response.json();
  return registryItemSchema.parse(built);
}

export async function loadDesignSystem() {
  return designSystem;
}
