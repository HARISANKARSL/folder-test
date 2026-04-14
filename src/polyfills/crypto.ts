/**
 * DEV-ONLY: Polyfill Web Crypto getRandomValues for non-secure HTTP contexts (LAN IP)
 *
 * This allows Keycloak to work when accessing via http://<LAN_IP>:<port>/ in development.
 * Do NOT rely on this in production; use HTTPS instead.
 *
 * This polyfill uses Math.random() instead of cryptographically secure random values,
 * which is acceptable for development but NOT for production.
 */

// Only apply polyfill in development and if crypto is not available
if (import.meta.env.DEV && typeof window !== 'undefined') {
  if (!window.crypto) {
    // @ts-ignore
    window.crypto = {};
  }

  if (!window.crypto.getRandomValues) {
    console.warn(
      '[Crypto Polyfill] Using Math.random() fallback for crypto.getRandomValues(). ' +
      'This is NOT cryptographically secure and should only be used in development!'
    );

    window.crypto.getRandomValues = function (array: Uint8Array | Uint16Array | Uint32Array) {
      for (let i = 0; i < array.length; i++) {
        // Use Math.random() to fill the array
        // This is NOT secure, but allows development over HTTP
        array[i] = Math.floor(Math.random() * 256);
      }
      return array;
    };
  }

  if (!window.crypto.subtle) {
    console.warn('[Crypto Polyfill] crypto.subtle is not available. Some Keycloak features may not work.');
  }
}

export {};
