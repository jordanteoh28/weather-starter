import { defineCollection, z } from 'astro:content';

const docs = defineCollection({
  schema: z.object({
    title: z.string(),
    sidebar: z
      .object({
        hidden: z.boolean().default(false),
      })
      .default({ hidden: false }),
    head: z.array(z.any()).default([]),
  }),
});

export const collections = {
  docs,
};
