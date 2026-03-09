import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['cjs', 'esm'],
  dts: true,
  external: [
    'react',
    'react-dom',
    'overlay-kit',
    'sonner',
    'gsap',
    'lucide-react',
    'react-markdown',
    'remark-gfm',
    'remark-math',
    'rehype-highlight',
    'rehype-katex',
  ],
  banner: {
    js: '"use client";',
  },
});
