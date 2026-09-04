import dns from 'node:dns';

const originalLookup = dns.lookup.bind(dns);
const originalLookupPromise = dns.promises.lookup.bind(dns.promises);

function lookupLocalhost(hostname, options, callback) {
  if (typeof hostname === 'string' && (hostname === 'localhost' || hostname === '127.0.0.1')) {
    const cb = typeof options === 'function' ? options : callback;
    const opts = typeof options === 'object' && options !== null ? options : {};
    const family = opts.family === 6 ? 6 : 4;
    queueMicrotask(() => cb?.(null, family === 6 ? '::1' : '127.0.0.1', family));
    return true;
  }

  return false;
}

dns.lookup = ((hostname, options, callback) => {
  if (lookupLocalhost(hostname, options, callback)) return;
  return originalLookup(hostname, options, callback);
});

dns.promises.lookup = async (hostname, options) => {
  if (typeof hostname === 'string' && (hostname === 'localhost' || hostname === '127.0.0.1')) {
    const opts = typeof options === 'object' && options !== null ? options : {};
    const family = opts.family === 6 ? 6 : 4;
    return {
      address: family === 6 ? '::1' : '127.0.0.1',
      family,
    };
  }

  return originalLookupPromise(hostname, options);
};

process.argv = ['node', 'astro', ...process.argv.slice(2)];

await import('../../node_modules/astro/astro.js');
