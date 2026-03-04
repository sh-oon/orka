import type { Options } from 'rehype-highlight';
import rehypeHighlight from 'rehype-highlight';

const options: Options = {
  detect: false,
};

/**
 * Pre-configured rehype-highlight plugin.
 * Uses lowlight common language set with auto-detection disabled.
 */
const rehypeHighlightLite: [typeof rehypeHighlight, Options] = [rehypeHighlight, options];

export default rehypeHighlightLite;
