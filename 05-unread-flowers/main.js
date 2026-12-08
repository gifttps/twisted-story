// Page contract: window.READY, window.render(t), window.DUR, window.EV, window.TEXTS
import { textures } from './engine/toon.js';
const Q = new URLSearchParams(location.search);
const cv = document.getElementById('c'), g = cv.getContext('2d');
await Promise.all(['80px Slab', '500 40px Jost', '600 40px Jost', '400 40px Mitr', '500 40px Mitr', '600 40px Mitr'].map(f => document.fonts.load(f, 'กขabc')));
textures();
const story = await (await fetch('story.json')).json();
const lines = await (await fetch('lines.json')).json();
const film = await import('./film.js');
film.setup(story, lines);
window.DUR = film.DUR();
window.EV = film.events();
window.TEXTS = t => film.texts(t);
const T0 = +(Q.get('t0') || 0), LEN = +(Q.get('len') || 0);
if (LEN) window.DUR = Math.min(LEN, film.DUR() - T0);
window.render = t => { g.setTransform(1, 0, 0, 1, 0, 0); film.renderFilm(g, t + T0, Q); };
window.READY = true;
