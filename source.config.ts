import {
  defineConfig,
  defineDocs,
  frontmatterSchema,
} from 'fumadocs-mdx/config';
import { z } from 'zod';
import rehypeReading from './lib/rehype-reading.mjs';
import remarkWesternDigits, { westernDigits } from './lib/western-digits.mjs';

// Numbers are published in Western digits (0-9) in both languages, however they are written.
const western = z.string().transform(westernDigits);

export const docs = defineDocs({
  dir: 'content/docs',
  docs: { schema: frontmatterSchema.extend({ title: western, description: western.optional() }).passthrough() },
});

export default defineConfig({ mdxOptions: {
    // First, so headings, the table of contents and the search index get the converted text.
    remarkPlugins: (plugins) => [remarkWesternDigits, ...plugins],
    rehypePlugins: [rehypeReading],
  }, });
