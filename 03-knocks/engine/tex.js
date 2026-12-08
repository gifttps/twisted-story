// Canvas textures: every word on a prop is live text drawn here, so the spelling is exact.
import * as THREE from 'three';
import { mulberry } from '/core/lib.js';

export function canvasTex(w, h, draw, opts = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d');
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  if (opts.repeat) { tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(...opts.repeat); }
  let last = null;
  tex.redraw = (...a) => { const key = JSON.stringify(a); if (key === last) return; last = key; g.save(); g.clearRect(0, 0, w, h); draw(g, w, h, ...a); g.restore(); tex.needsUpdate = true; };
  tex.redraw();
  tex.canvas = c; tex.g = g;
  return tex;
}

const radial = (inner, outer) => canvasTex(128, 128, (g, w) => {
  const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
  gr.addColorStop(0, inner); gr.addColorStop(.35, outer); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, w, w);
});
export const softSprite = () => radial('rgba(255,255,255,1)', 'rgba(255,255,255,.35)');
export const starSprite = () => canvasTex(128, 128, (g, w) => {
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, '#fff'); gr.addColorStop(.25, 'rgba(255,255,255,.6)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, w, w);
});
export const sparkSprite = () => canvasTex(128, 128, (g, w) => {
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, '#fff'); gr.addColorStop(.15, 'rgba(255,255,255,.9)'); gr.addColorStop(.4, 'rgba(255,255,255,.2)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, w, w);
  g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 3;
  g.beginPath(); g.moveTo(64, 8); g.lineTo(64, 120); g.moveTo(8, 64); g.lineTo(120, 64); g.stroke();
});
export const smokeSprite = () => canvasTex(128, 128, (g, w) => {
  const r = mulberry(5);
  for (let i = 0; i < 14; i++) { const x = 40 + r() * 48, y = 40 + r() * 48, rr = 18 + r() * 26; const gr = g.createRadialGradient(x, y, 0, x, y, rr); gr.addColorStop(0, 'rgba(255,255,255,.35)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, w); }
});

export const woodTex = (base = '#8a5a3b', rep = [2, 2], seed = 3) => canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h); const r = mulberry(seed);
  for (let i = 0; i < 8; i++) { g.fillStyle = `rgba(0,0,0,${.05 + r() * .06})`; g.fillRect(0, i * 64, w, 2); }
  for (let i = 0; i < 120; i++) { g.strokeStyle = `rgba(${r() > .5 ? '255,230,200' : '40,20,10'},${.04 + r() * .05})`; g.lineWidth = 1 + r() * 2; const y = r() * h; g.beginPath(); g.moveTo(0, y); g.bezierCurveTo(w * .3, y + (r() - .5) * 20, w * .7, y + (r() - .5) * 20, w, y + (r() - .5) * 10); g.stroke(); }
}, { repeat: rep });

export const wallTex = (base = '#e9d8c0', stripe = 'rgba(255,255,255,.08)', rep = [3, 2]) => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let x = 0; x < w; x += 32) { g.fillStyle = stripe; g.fillRect(x, 0, 12, h); }
}, { repeat: rep });

export const knitTex = (base, stripe, rep = [1, 1]) => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h);
  for (let y = 0; y < h; y += 6) { g.fillStyle = y % 12 ? 'rgba(0,0,0,.07)' : 'rgba(255,255,255,.05)'; g.fillRect(0, y, w, 3); }
  if (stripe) { g.fillStyle = stripe; g.fillRect(0, 90, w, 14); g.fillRect(0, 150, w, 14); }
}, { repeat: rep });

export const starPJTex = (base = '#2f3f7a', star = '#ffd76a') => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h); const r = mulberry(11); g.fillStyle = star;
  for (let i = 0; i < 26; i++) { const x = r() * w, y = r() * h, s = 7 + r() * 5; g.beginPath(); for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? s * .45 : s; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.fill(); }
});

export const plaidTex = (a = '#2E6B4F', b = '#C8323C') => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = a; g.fillRect(0, 0, w, h);
  g.fillStyle = b; for (let i = 0; i < 4; i++) { g.globalAlpha = .5; g.fillRect(i * 64 + 20, 0, 18, h); g.fillRect(0, i * 64 + 20, w, 18); }
  g.globalAlpha = 1;
});

export const sarongTex = (base = '#2E6B4F', line = '#E7B84A') => canvasTex(256, 256, (g, w, h) => {
  g.fillStyle = base; g.fillRect(0, 0, w, h); g.strokeStyle = line; g.lineWidth = 4;
  for (let y = 20; y < h; y += 40) { g.beginPath(); for (let x = 0; x <= w; x += 16) g.lineTo(x, y + (x / 16 % 2 ? 8 : -8)); g.stroke(); }
});

// a live text label (plates, calendars, signs)
export function labelTex(w, h, draw) { return canvasTex(w, h, draw); }

// wrist counter: mint digits on a dark rounded screen; value can be a number or a string
export const counterTex = () => canvasTex(256, 128, (g, w, h, val = 1000, dim = 0) => {
  g.fillStyle = dim ? '#26302f' : '#0d1a1c'; g.beginPath(); g.roundRect(4, 4, w - 8, h - 8, 34); g.fill();
  const c = dim ? '#d6dedd' : '#7CF5C8';
  g.font = '700 84px Prompt'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.shadowColor = c; g.shadowBlur = dim ? 0 : 18; g.fillStyle = c; g.fillText(String(val), w / 2, h / 2 + 4);
});

// analog clock face (hands drawn as geometry elsewhere) with Thai numerals avoided: plain dial with ticks
export const clockFaceTex = () => canvasTex(256, 256, (g, w) => {
  g.fillStyle = '#f6ecd6'; g.beginPath(); g.arc(128, 128, 124, 0, 7); g.fill();
  g.strokeStyle = '#3a2a20'; for (let i = 0; i < 60; i++) { const a = i * Math.PI / 30, r0 = i % 5 ? 108 : 96; g.lineWidth = i % 5 ? 2 : 6; g.beginPath(); g.moveTo(128 + Math.cos(a) * r0, 128 + Math.sin(a) * r0); g.lineTo(128 + Math.cos(a) * 116, 128 + Math.sin(a) * 116); g.stroke(); }
  g.font = '700 30px Prompt'; g.fillStyle = '#3a2a20'; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let i = 1; i <= 12; i++) { const a = -Math.PI / 2 + i * Math.PI / 6; g.fillText(String(i), 128 + Math.cos(a) * 76, 130 + Math.sin(a) * 76); }
});
