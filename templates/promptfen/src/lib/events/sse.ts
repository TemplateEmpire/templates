/**
 * Server-Sent Events helper — turns an `eventBus` channel subscription into a
 * `Response` whose body is a long-lived SSE stream.
 *
 * Wire format:
 *   data: <json-serialized event>\n\n
 *   : ping\n\n            (keep-alive comment frame, every keepAliveSeconds)
 *
 * Headers:
 *   Content-Type:        text/event-stream
 *   Cache-Control:       no-cache, no-transform
 *   Connection:          keep-alive
 *   X-Accel-Buffering:   no   (disables nginx response buffering)
 *
 * Lifecycle:
 *   1. Optional `authorize()` runs before the stream is constructed. If it
 *      returns false (or throws) we return `401` JSON and never open a stream.
 *   2. We subscribe to the bus FIRST so any event published during
 *      `onConnect()` reaches this connection.
 *   3. `onConnect()` runs on the subscription channel. It is intended for
 *      hydrating a fresh client (e.g. publishing a snapshot to the bus).
 *      Note: because publishes broadcast to ALL subscribers on the channel,
 *      this primitive does NOT support per-connection replay — that is a
 *      Phase 4+ concern and requires per-user channels or a replay buffer.
 *   4. Keep-alive ping (`: ping\n\n`) every `keepAliveSeconds` keeps proxies
 *      from closing the connection.
 *   5. On `request.signal` abort (client disconnect) we unsubscribe, clear the
 *      ping interval, and close the stream.
 *
 * @module lib/events/sse
 */

import { eventBus, type EventChannel } from '@/lib/events/bus';
import { SITE_CONFIG } from '@/lib/site-config';
import { logger } from '@/lib/logger';

export interface CreateSSEResponseOptions<T> {
  /** Bus channel to subscribe to. */
  channel: EventChannel;

  /**
   * Optional callback fired AFTER the bus subscription is in place. Use this
   * to publish a snapshot / replay onto the channel for the freshly-connected
   * client. Limitation: any publish reaches every subscriber on the channel,
   * not just this connection. For per-user replay, scope your channel name
   * (e.g. `notifications:user:<userId>`) and publish only there.
   */
  onConnect?: () => Promise<void> | void;

  /**
   * Optional authorization gate. Runs BEFORE the stream is constructed. If
   * it returns `false` (or throws) the helper responds with `401` JSON and
   * never opens a stream. Use this to wire `requireSession()` into a per-user
   * route while keeping the helper itself transport-agnostic.
   */
  authorize?: () => Promise<boolean> | boolean;

  /**
   * Custom event serializer. Defaults to `JSON.stringify`. Override to drop
   * fields that should never reach the client, or to switch to NDJSON / a
   * custom envelope.
   */
  serialize?: (event: T) => string;

  /** Override the keep-alive interval (seconds). Defaults to `SITE_CONFIG.events.keepAliveSeconds`. */
  keepAliveSeconds?: number;

  /**
   * AbortSignal for client disconnect. In Next.js App Router this is
   * `request.signal`. Wired separately so the helper stays usable in unit
   * tests with a manual `AbortController`.
   */
  signal?: AbortSignal;
}

const ENCODER = new TextEncoder();

/**
 * Build the SSE response. Always returns a Response — either a streaming
 * `text/event-stream` body, or a `401` JSON envelope if `authorize` rejects.
 */
export async function createSSEResponse<T>(
  opts: CreateSSEResponseOptions<T>,
): Promise<Response> {
  if (opts.authorize) {
    let allowed = false;
    try {
      allowed = await opts.authorize();
    } catch (err) {
      logger.debug({ err, channel: opts.channel }, 'SSE authorize callback threw');
      allowed = false;
    }
    if (!allowed) {
      return new Response(
        JSON.stringify({ error: { code: 'UNAUTHORIZED', message: 'Authentication required' } }),
        { status: 401, headers: { 'Content-Type': 'application/json' } },
      );
    }
  }

  const serialize = opts.serialize ?? ((event: T) => JSON.stringify(event));
  const keepAliveSeconds = opts.keepAliveSeconds ?? SITE_CONFIG.events.keepAliveSeconds;
  const keepAliveMs = Math.max(1, keepAliveSeconds) * 1000;

  const stream = new ReadableStream<Uint8Array>({
    start(controller) {
      let closed = false;
      const safeEnqueue = (chunk: string) => {
        if (closed) return;
        try {
          controller.enqueue(ENCODER.encode(chunk));
        } catch (err) {
          logger.debug({ err, channel: opts.channel }, 'SSE enqueue failed; closing stream');
          cleanup();
        }
      };

      // 1) Subscribe FIRST so any event published during onConnect reaches us.
      const unsubscribe = eventBus.subscribe<T>(opts.channel, (event) => {
        try {
          safeEnqueue(`data: ${serialize(event)}\n\n`);
        } catch (err) {
          logger.error({ err, channel: opts.channel }, 'SSE serialize failed');
        }
      });

      // 2) Keep-alive ping. SSE comment frames are ignored by EventSource but
      //    keep proxies from idling out.
      const pingInterval = setInterval(() => {
        safeEnqueue(`: ping\n\n`);
      }, keepAliveMs);

      // 3) Client-disconnect handling.
      const signal = opts.signal;
      const onAbort = () => cleanup();
      signal?.addEventListener('abort', onAbort, { once: true });

      function cleanup() {
        if (closed) return;
        closed = true;
        clearInterval(pingInterval);
        unsubscribe();
        signal?.removeEventListener('abort', onAbort);
        try {
          controller.close();
        } catch {
          /* already closed by abort */
        }
      }

      // 4) Optional replay/hydrate after subscribe is in place.
      if (opts.onConnect) {
        Promise.resolve()
          .then(() => opts.onConnect?.())
          .catch((err) => {
            logger.error({ err, channel: opts.channel }, 'SSE onConnect threw');
          });
      }

      // Expose cleanup on the controller's cancel path (consumer cancels).
      // Note: ReadableStream `cancel` is invoked when the response stream is
      // cancelled by the platform; we re-route to our cleanup so we don't
      // double-close.
      // (No-op here — `cancel` is wired below via the start scope.)
      // Re-bind cleanup via a closure so cancel() can reach it.
      (this as unknown as { __cleanup: () => void }).__cleanup = cleanup;
    },
    cancel() {
      const c = (this as unknown as { __cleanup?: () => void }).__cleanup;
      if (c) c();
    },
  });

  return new Response(stream, {
    status: 200,
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache, no-transform',
      Connection: 'keep-alive',
      'X-Accel-Buffering': 'no',
    },
  });
}
