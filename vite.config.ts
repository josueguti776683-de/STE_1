import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {fileURLToPath} from 'url';
import {defineConfig} from 'vite';
import {VitePWA} from 'vite-plugin-pwa';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const fakeSend = () => {};
const fakeHot = {
  send: fakeSend,
  on: () => {},
  off: () => {},
  invalidate: () => {},
  listen: () => {},
};
const fakeWs = {
  send: fakeSend,
  close: () => {},
  on: () => {},
  off: () => {},
  listen: () => {},
};

const fakeClient = {
  hot: fakeHot,
};

const fakeEnvironments = {
  client: fakeClient,
};

// Prototype properties fallback - define FIRST under original defineProperty to avoid any lifecycle interference
try {
  Object.defineProperty(Object.prototype, 'environments', {
    get() {
      return fakeEnvironments;
    },
    set(v) {
      const isFalsy = v === undefined || v === null;
      Object.defineProperty(this, 'environments', {
        value: isFalsy ? fakeEnvironments : v,
        writable: true,
        configurable: true,
        enumerable: true
      });
    },
    configurable: true,
  });
} catch (e) {}

try {
  Object.defineProperty(Object.prototype, 'client', {
    get() {
      return fakeClient;
    },
    set(v) {
      const isFalsy = v === undefined || v === null;
      Object.defineProperty(this, 'client', {
        value: isFalsy ? fakeClient : v,
        writable: true,
        configurable: true,
        enumerable: true
      });
    },
    configurable: true,
  });
} catch (e) {}

try {
  Object.defineProperty(Object.prototype, 'hot', {
    get() {
      return fakeHot;
    },
    set(v) {
      const isFalsy = v === undefined || v === null;
      Object.defineProperty(this, 'hot', {
        value: isFalsy ? fakeHot : v,
        writable: true,
        configurable: true,
        enumerable: true
      });
    },
    configurable: true,
  });
} catch (e) {}

try {
  Object.defineProperty(Object.prototype, 'ws', {
    get() {
      return fakeWs;
    },
    set(v) {
      const isFalsy = v === undefined || v === null;
      Object.defineProperty(this, 'ws', {
        value: isFalsy ? fakeWs : v,
        writable: true,
        configurable: true,
        enumerable: true
      });
    },
    configurable: true,
  });
} catch (e) {}

// Extremely robust Object interception to bypass any "Cannot read properties of undefined (reading 'send')" in any circumstance
try {
  const originalDefineProperty = Object.defineProperty;
  Object.defineProperty = function(obj, prop, descriptor) {
    if ((prop === 'hot' || prop === 'ws') && descriptor) {
      const isHot = prop === 'hot';
      const fallback = isHot ? fakeHot : fakeWs;

      if ('value' in descriptor) {
        if (descriptor.value === undefined || descriptor.value === null) {
          descriptor.value = fallback;
        }
      } else if ('get' in descriptor && descriptor.get) {
        const originalGet = descriptor.get;
        if (!(originalGet as any).__isHmrShim) {
          const wrapperGet = function() {
            const val = originalGet.call(this);
            return (val === undefined || val === null) ? fallback : val;
          };
          (wrapperGet as any).__isHmrShim = true;
          descriptor.get = wrapperGet;
        }
      }
    }
    return originalDefineProperty.call(Object, obj, prop, descriptor);
  };
} catch (e) {
  console.warn('Could not patch Object.defineProperty:', e);
}

try {
  const originalDefineProperties = Object.defineProperties;
  Object.defineProperties = function(obj, properties) {
    if (properties) {
      for (const prop of ['hot', 'ws']) {
        if (prop in properties && properties[prop]) {
          const isHot = prop === 'hot';
          const fallback = isHot ? fakeHot : fakeWs;
          const descriptor = properties[prop];

          if ('value' in descriptor) {
            if (descriptor.value === undefined || descriptor.value === null) {
              descriptor.value = fallback;
            }
          } else if ('get' in descriptor && descriptor.get) {
            const originalGet = descriptor.get;
            if (!(originalGet as any).__isHmrShim) {
              const wrapperGet = function() {
                const val = originalGet.call(this);
                return (val === undefined || val === null) ? fallback : val;
              };
              (wrapperGet as any).__isHmrShim = true;
              descriptor.get = wrapperGet;
            }
          }
        }
      }
    }
    return originalDefineProperties.call(Object, obj, properties);
  };
} catch (e) {
  console.warn('Could not patch Object.defineProperties:', e);
}

export default defineConfig(() => {
  return {
    plugins: [
      {
        name: 'disable-hmr-shim',
        enforce: 'pre',
        configureServer(server) {
          const patchObject = (obj: any) => {
            if (!obj) return;
            try {
              if (obj.hot === undefined || obj.hot === null) {
                obj.hot = fakeHot;
              }
            } catch (e) {}
            try {
              if (obj.ws === undefined || obj.ws === null) {
                obj.ws = fakeWs;
              }
            } catch (e) {}
          };

          patchObject(server);
          if (server.environments) {
            for (const env of Object.values(server.environments)) {
              patchObject(env);
            }
          }
        },
        hotUpdate(ctx) {
          const patchObject = (obj: any) => {
            if (!obj) return;
            try {
              if (obj.hot === undefined || obj.hot === null) {
                obj.hot = fakeHot;
              }
            } catch (e) {}
            try {
              if (obj.ws === undefined || obj.ws === null) {
                obj.ws = fakeWs;
              }
            } catch (e) {}
          };

          patchObject(ctx.server);
          patchObject((ctx as any).environment);
          patchObject((this as any).environment);
        },
        handleHotUpdate(ctx) {
          const patchObject = (obj: any) => {
            if (!obj) return;
            try {
              if (obj.hot === undefined || obj.hot === null) {
                obj.hot = fakeHot;
              }
            } catch (e) {}
            try {
              if (obj.ws === undefined || obj.ws === null) {
                obj.ws = fakeWs;
              }
            } catch (e) {}
          };

          patchObject(ctx.server);
          patchObject((ctx as any).environment);
          patchObject((this as any).environment);
        }
      },
      react(),
      tailwindcss(),
      VitePWA({
        registerType: 'autoUpdate',
        manifestFilename: 'manifest.json',
        injectRegister: 'inline',
        includeAssets: ['icon-192.png', 'icon-512.png', 'screenshot-1.png', 'screenshot-2.png', 'icon.svg'],
        manifest: {
          id: '/',
          name: 'Technical Maintenance Academy',
          short_name: 'TMA STE',
          description: 'Sistema de entrenamiento forzado y memorización técnica para mecánicos de aviación.',
          start_url: '/',
          scope: '/',
          lang: 'es',
          dir: 'ltr',
          display: 'standalone',
          display_override: [
            'standalone',
            'window-controls-overlay'
          ],
          background_color: '#0f172a',
          theme_color: '#0f172a',
          orientation: 'portrait-primary',
          prefer_related_applications: false,
          related_applications: [
            {
              platform: 'webapp',
              url: 'https://one-five-flame.vercel.app/manifest.json'
            }
          ],
          scope_extensions: [
            {
              origin: '*.vercel.app'
            },
            {
              origin: '*.run.app'
            }
          ],
          iarc_rating_id: 'e86b20fc-e137-4d1a-b6d8-111dbda07d9f',
          categories: [
            'education',
            'utilities'
          ],
          icons: [
            {
              src: '/icon-192.png',
              sizes: '192x192',
              type: 'image/png',
              purpose: 'any'
            },
            {
              src: '/icon-512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'any'
            },
            {
              src: '/icon-512.png',
              sizes: '512x512',
              type: 'image/png',
              purpose: 'maskable'
            }
          ],
          screenshots: [
            {
              src: '/screenshot-1.png',
              sizes: '1280x720',
              type: 'image/png',
              form_factor: 'wide'
            },
            {
              src: '/screenshot-2.png',
              sizes: '1080x1920',
              type: 'image/png',
              form_factor: 'narrow'
            }
          ],
          shortcuts: [
            {
              name: 'TMA 1: General',
              short_name: 'TMA 1',
              description: 'Mantenimiento General (TMA 1)',
              url: '/?tma=tma1',
              icons: [
                {
                  src: '/icon-192.png',
                  sizes: '192x192',
                  type: 'image/png'
                }
              ]
            },
            {
              name: 'TMA 2: Estructuras',
              short_name: 'TMA 2',
              description: 'Estructuras de aeronaves (TMA 2)',
              url: '/?tma=tma2',
              icons: [
                {
                  src: '/icon-192.png',
                  sizes: '192x192',
                  type: 'image/png'
                }
              ]
            },
            {
              name: 'TMA 3: Sistemas',
              short_name: 'TMA 3',
              description: 'Sistemas e Hidráulica (TMA 3)',
              url: '/?tma=tma3',
              icons: [
                {
                  src: '/icon-192.png',
                  sizes: '192x192',
                  type: 'image/png'
                }
              ]
            },
            {
              name: 'TMA 4: Motores',
              short_name: 'TMA 4',
              description: 'Motores y Hélices (TMA 4)',
              url: '/?tma=tma4',
              icons: [
                {
                  src: '/icon-192.png',
                  sizes: '192x192',
                  type: 'image/png'
                }
              ]
            }
          ]
        },
        devOptions: {
          enabled: true
        }
      })
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
