/**
 * The tokenized login URL of an isolated acceptance host.
 *
 * Up to 0.2.2 Connection composed it; 0.3.0 moved token login into its own
 * plugin, which contributes the URL through the `webserver/entry-url` event.
 * Acceptance only: the plugin itself never handles login tokens.
 */
export function hostLoginUrl(ctx, baseUrl) {
  if (typeof ctx.connection.authenticatedUrl === 'function') return ctx.connection.authenticatedUrl(baseUrl);
  const entries = [];
  ctx.emit('webserver/entry-url', baseUrl, entries);
  const entry = entries.find(item => new URL(item.url).searchParams.has('token'));
  if (!entry) throw Error('The host contributed no tokenized login URL.');
  return entry.url;
}
