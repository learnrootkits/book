import { defineCollection } from 'astro:content';
import { z } from 'astro/zod';
import { docsLoader } from '@astrojs/starlight/loaders';
import { docsSchema } from '@astrojs/starlight/schema';

export const collections = {
	docs: defineCollection({
		loader: docsLoader(),
		// Only for the pages in glossary/: the words that link to the page, its category, another name for it,
		// and its technique IDs in MITRE ATT&CK.
		schema: docsSchema({ extend: z.object({ words: z.array(z.string()).optional(), kind: z.string().optional(), also: z.string().optional(), attack: z.array(z.string()).optional() }) }),
	}),
};
