// Lazily load an external script once and resolve when ready.
// Used for Razorpay Checkout.js and the PayPal JS SDK (and reused for subscriptions in 1b),
// so the payment SDKs are not bundled and only load when a user opens checkout.
const cache = {};

export function loadScript(src) {
  if (cache[src]) return cache[src];
  cache[src] = new Promise((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`)) {
      resolve(true);
      return;
    }
    const s = document.createElement('script');
    s.src = src;
    s.async = true;
    s.onload = () => resolve(true);
    s.onerror = () => {
      cache[src] = null; // allow a retry on next call
      reject(new Error(`Failed to load ${src}`));
    };
    document.body.appendChild(s);
  });
  return cache[src];
}
