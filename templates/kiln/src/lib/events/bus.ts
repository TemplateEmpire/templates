/**
 * In-memory event bus — single-process pubsub primitive.
 *
 * This is the **shape** of the event bus contract. The implementation is a
 * tiny in-memory `Map<channel, Set<listener>>`. It is single-process and
 * NOT durable — events are lost on process restart and are never delivered
 * across instances of a horizontally scaled deployment.
 *
 * Developers running multi-instance deployments MUST swap the implementation for
 * a real broker (ioredis pubsub, NATS, Cloudflare Durable Objects). The
 * `publish` / `subscribe` API is the only contract downstream consumers
 * (SSE routes, the `useEventStream` hook) are coupled to. As long as a
 * replacement bus exposes the same two methods, the rest of the template
 * works unmodified.
 *
 * Design notes:
 * - `publish` is **synchronous**. It dispatches to all listeners on the
 *   channel before returning. Each listener call is wrapped in try/catch so
 *   one slow or throwing listener does not block the others.
 * - `subscribe` returns an **unsubscribe function**. Failing to call it on
 *   teardown leaks a listener — every long-lived consumer (SSE routes, hooks)
 *   must call unsubscribe on disconnect / unmount.
 * - There is no message buffering, replay, or persistence. Subscribers only
 *   receive events published while they are subscribed. Replay-on-connect is
 *   a Phase 4+ concern and lives in the route handler (via `onConnect`).
 *
 * @module lib/events/bus
 */

import { logger } from '@/lib/logger';

export type EventChannel = string;
export type EventListener<T> = (event: T) => void;

class EventBus {
  private readonly channels = new Map<EventChannel, Set<EventListener<unknown>>>();

  /**
   * Publish an event to all subscribers of `channel`.
   *
   * Listeners are invoked synchronously. Errors thrown by individual
   * listeners are caught and logged so a single misbehaving listener does
   * not block siblings.
   */
  publish<T>(channel: EventChannel, event: T): void {
    const listeners = this.channels.get(channel);
    if (!listeners || listeners.size === 0) {
      return;
    }
    for (const listener of listeners) {
      try {
        (listener as EventListener<T>)(event);
      } catch (err) {
        logger.error({ err, channel }, 'Event bus listener threw');
      }
    }
  }

  /**
   * Subscribe to a channel. Returns an unsubscribe function that removes the
   * listener. Callers MUST invoke the returned function on teardown — failure
   * to do so leaks the listener for the lifetime of the process.
   */
  subscribe<T>(channel: EventChannel, listener: EventListener<T>): () => void {
    let set = this.channels.get(channel);
    if (!set) {
      set = new Set();
      this.channels.set(channel, set);
    }
    const wrapped = listener as EventListener<unknown>;
    set.add(wrapped);

    let active = true;
    return () => {
      if (!active) return;
      active = false;
      const current = this.channels.get(channel);
      if (!current) return;
      current.delete(wrapped);
      if (current.size === 0) {
        this.channels.delete(channel);
      }
    };
  }

  /** Diagnostic: number of channels with at least one listener. */
  channelCount(): number {
    return this.channels.size;
  }

  /** Diagnostic: number of listeners on `channel`. */
  listenerCount(channel: EventChannel): number {
    return this.channels.get(channel)?.size ?? 0;
  }
}

/**
 * Process-wide singleton. Module-level state is shared across all imports
 * within the same Node.js process. Cluster / multi-instance developers must
 * replace this with a broker-backed implementation (see module JSDoc).
 */
export const eventBus = new EventBus();
