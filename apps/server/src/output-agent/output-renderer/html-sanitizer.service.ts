import { Injectable } from '@nestjs/common';

const SCRIPT_TAG_RE = /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi;
const EVENT_HANDLER_RE = /\s+on\w+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]*)/gi;
const JAVASCRIPT_URI_RE = /(?:href|src|action)\s*=\s*(?:"javascript:[^"]*"|'javascript:[^']*')/gi;
const DANGEROUS_TAGS_RE = /<\/?\s*(?:iframe|object|embed|applet|form|meta|link|base)\b[^>]*>/gi;
const DATA_URI_NON_IMAGE_RE =
  /(?:href|src)\s*=\s*(?:"data:(?!image\/)[^"]*"|'data:(?!image\/)[^']*')/gi;

@Injectable()
export class HtmlSanitizerService {
  sanitize(html: string): string {
    let safe = html;

    // Remove <script> tags and their content
    safe = safe.replace(SCRIPT_TAG_RE, '');

    // Remove on* event handlers
    safe = safe.replace(EVENT_HANDLER_RE, '');

    // Remove javascript: URIs
    safe = safe.replace(JAVASCRIPT_URI_RE, '');

    // Remove dangerous tags (iframe, object, embed, applet, form, meta, link, base)
    safe = safe.replace(DANGEROUS_TAGS_RE, '');

    // Remove non-image data: URIs
    safe = safe.replace(DATA_URI_NON_IMAGE_RE, '');

    // Force target="_blank" on all <a> tags for safety
    safe = safe.replace(/<a\s/gi, '<a target="_blank" rel="noopener noreferrer" ');

    return safe;
  }
}
