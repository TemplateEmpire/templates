/**
 * Custom event name used by external triggers (e.g. the topbar search
 * button) to open the Cmd+K palette without prop-drilling. The palette
 * itself listens for this on `window`.
 */
export const CMDK_OPEN_EVENT = 'nexus:cmdk-open';
