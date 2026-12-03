import { createServer, defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

/** Puts the landing page's first screen into the HTML, in both languages, and starts the 3D download early. */
const firstScreen = (): Plugin => ({
  name: 'first-screen', apply: 'build',
  transformIndexHtml: {
    order: 'post',
    async handler(html, ctx) {
      const files = Object.values(ctx.bundle ?? {}), world = files.find((f) => f.type === 'chunk' && f.name === 'world')!.fileName;
      const font = (n: string) => '/' + files.find((f) => f.fileName.includes(n))!.fileName;
      const dev = await createServer({ configFile: false, plugins: [react()], server: { middlewareMode: true }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true, include: [] } });
      const { firstScreen: draw } = await dev.ssrLoadModule('/src/prerender.tsx') as typeof import('./src/prerender');
      const page = (['en', 'bn'] as const).map((l) => `<template id="fs-${l}">${draw(l)}</template>`).join('');
      await dev.close();
      return html
        .replace('/*EARLY*/', `var L=document.documentElement.lang,A=function(a){var l=document.createElement("link");for(var k in a)l.setAttribute(k,a[k]);document.head.appendChild(l)};`
          + `A({rel:"preload",as:"font",type:"font/woff2",crossorigin:"",href:L=="bn"?"${font('anek-bangla')}":"${font('anek-latin')}"});`
          // the 3D world starts downloading once the first screen has been painted, so the two never compete
          + `if(!/^#[/]?app/.test(location.hash)&&!(navigator.connection&&navigator.connection.saveData))addEventListener("DOMContentLoaded",function(){requestAnimationFrame(function(){setTimeout(function(){A({rel:"modulepreload",crossorigin:"",fetchpriority:"low",href:"/${world}"})})})});`)
        .replace(/<link rel="stylesheet"[^>]*href="\/(assets\/index-[^"]+\.css)">/, (_, f: string) => {
          const css = files.find((x) => x.fileName === f); if (css?.type !== 'asset') throw new Error('landing styles not found');
          return `<style>${css.source}</style>`;
        })
        .replace('<div id="root"></div>', `${page}<div id="root"></div><script>(function(){if(/^#[/]?app/.test(location.hash))return;var t=document.getElementById("fs-"+document.documentElement.lang);if(t)document.getElementById("root").appendChild(t.content.cloneNode(true))})()</script>`);
    },
  },
});

export default defineConfig({ plugins: [react(), firstScreen()], build: { target: 'es2022' } });
