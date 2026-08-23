import {ServerRouter} from 'react-router';
import {isbot} from 'isbot';
import {renderToReadableStream} from 'react-dom/server';
import {
  createContentSecurityPolicy,
  type HydrogenRouterContextProvider,
} from '@shopify/hydrogen';
import type {EntryContext} from 'react-router';

export default async function handleRequest(
  request: Request,
  responseStatusCode: number,
  responseHeaders: Headers,
  reactRouterContext: EntryContext,
  context: HydrogenRouterContextProvider,
) {
  const {nonce, header, NonceProvider} = createContentSecurityPolicy({
    shop: {
      checkoutDomain: context.env.PUBLIC_CHECKOUT_DOMAIN,
      storeDomain: context.env.PUBLIC_STORE_DOMAIN,
    },
    // The landing page's featured images and custom fonts are hosted on
    // assets.codepen.io. Hydrogen's default policy doesn't set an explicit
    // img-src/font-src (so it normally falls back to default-src, which
    // doesn't include this host), so it must be added explicitly here or
    // the browser silently blocks the images/fonts with no visible error
    // beyond the console. 'self' and cdn.shopify.com are re-added because
    // setting these directives replaces the default rather than merging
    // with it, and other pages on the site load images from those origins.
    imgSrc: ["'self'", 'https://cdn.shopify.com', 'https://assets.codepen.io', 'data:'],
    fontSrc: ["'self'", 'https://assets.codepen.io'],
  });

  const body = await renderToReadableStream(
    <NonceProvider>
      <ServerRouter
        context={reactRouterContext}
        url={request.url}
        nonce={nonce}
      />
    </NonceProvider>,
    {
      nonce,
      signal: request.signal,
      onError(error) {
        console.error(error);
        responseStatusCode = 500;
      },
    },
  );

  if (isbot(request.headers.get('user-agent'))) {
    await body.allReady;
  }

  responseHeaders.set('Content-Type', 'text/html');
  responseHeaders.set('Content-Security-Policy', header);

  return new Response(body, {
    headers: responseHeaders,
    status: responseStatusCode,
  });
}
