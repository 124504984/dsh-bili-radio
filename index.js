import { createBiliRadioRoutes } from './bili.js';

export const name = 'bili-radio';

export const inject = ['webServer'];

export function apply(ctx) {
  const disposers = [];
  const server = ctx.webServer;
  if (!server) throw new Error('bili-radio requires webServer service');

  for (const route of createBiliRadioRoutes(ctx)) {
    disposers.push(server.register(route));
  }

  ctx.effect(() => () => {
    for (const dispose of disposers.splice(0)) {
      try { dispose(); } catch { /* ignore disposal race */ }
    }
  }, 'bili-radio: routes');
}
