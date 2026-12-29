import { CARDS, CITIES, GIFTS, START } from './data';
import { fmt, svg } from './icons';
import { sfx } from './sfx';
import { project } from './view';
import * as sim from './sim';
import { fun, S } from './sim';

export const $ = (id: string) => document.getElementById(id); const html = (id: string, h: string) => { const e = $(id); if (e.innerHTML !== h) e.innerHTML = h; };
const COL = ['#ff6a55', '#8c62ff', '#21c4c0'];
export function banner(a: string, b = '') { const e = $('banner'); e.innerHTML = `${a}${b ? `<small>${b}</small>` : ''}`; e.classList.remove('on'); void e.offsetWidth; e.classList.add('on'); }
export function float(txt: string, p: { x: number; y: number; z: number }) { const box = $('floats'); while (box.childElementCount > 2) box.firstElementChild.remove(); const s = document.createElement('span'), [x, y] = project(p.x, p.y, p.z); s.textContent = txt; box.append(s); s.animate([{ transform: `translate(${x}px,${y}px) translate(-50%,-50%) scale(.4)`, opacity: 1 }, { transform: `translate(${x}px,${y - 44}px) translate(-50%,-50%) scale(1.1)`, opacity: 1, offset: 0.25 }, { transform: `translate(${x}px,${y - 90}px) translate(-50%,-50%) scale(1)`, opacity: 0 }], { duration: 950, easing: 'ease-out' }).onfinish = () => s.remove(); }
const icon = (id: string, n: string) => { ($(id).querySelector('i') as HTMLElement).innerHTML = svg(n); };
export function modal(h: string) { ($('modal').firstElementChild as HTMLElement).innerHTML = h; $('modal').hidden = false; }
export const closeModal = () => { $('modal').hidden = true; };

export function initUI(o: { sound: () => boolean }) {
  icon('coins', 'coin'); icon('gems', 'gem'); icon('city', 'flag'); icon('rush', 'pod'); $('gift').innerHTML = svg('gift'); $('sound').innerHTML = svg('sound');
  $('sound').onclick = () => { $('sound').innerHTML = svg(o.sound() ? 'mute' : 'sound'); }; $('gift').onclick = openGift;
  $('start').innerHTML = (['beams', 'fast'] as const).map(k => `<button class="big" data-k="${k}"><i>${svg(k === 'beams' ? 'beam' : 'speed')}</i>${k === 'beams' ? 'More beams' : 'Faster beam'}<span class="price"><i>${svg('coin')}</i>${START.cost}</span></button>`).join('');
  $('start').onpointerdown = e => { const b = (e.target as HTMLElement).closest('[data-k]') as HTMLElement; if (b) { if (!sim.buyStart(b.dataset.k as any)) sfx.no(); e.stopPropagation(); } };
  $('cards').onclick = e => { const b = (e.target as HTMLElement).closest('[data-c]') as HTMLElement; if (b) sim.pick(b.dataset.c); };
  $('hand').querySelector('span').textContent = matchMedia('(pointer:coarse)').matches ? 'Drag to walk' : 'WASD or drag to walk';
}
export const muteIcon = (m: boolean) => { $('sound').innerHTML = svg(m ? 'mute' : 'sound'); };
function openGift() {
  const d = S.giftDay % 7, ic = (g: typeof GIFTS[0]) => g.coins ? 'coin' : g.gems ? 'gem' : 'cash';
  modal(`<h2>Daily gift</h2><div class="days">${GIFTS.map((g, i) => `<div class="${i < d ? 'got' : i === d ? 'now' : ''}">Day ${i + 1}<i>${svg(ic(g))}</i>${g.label}</div>`).join('')}</div><button class="go" id="claim">Take it</button>`);
  $('claim').onclick = () => { sim.claimGift(); closeModal(); };
}
let shownCoins = -1, goalText = '', cardsKey = '', moved = 0; export const didMove = () => { moved = 1; };
export function tickUI(dt: number) {
  shownCoins = shownCoins < 0 || Math.abs(S.coins - shownCoins) < 1 ? S.coins : shownCoins + (S.coins - shownCoins) * Math.min(1, dt * 12); $('coins').lastElementChild.textContent = fmt(Math.round(shownCoins)); $('gems').hidden = !S.seen.gems; $('gems').lastElementChild.textContent = '' + S.gems;
  const c = sim.city(), done = S.city >= CITIES.length; $('city').hidden = !S.launches; $('city-name').textContent = done ? 'Earth is yours!' : `Invade ${c.name}`; ($('city').querySelector('u') as HTMLElement).style.width = (done ? 100 : Math.min(100, S.cityP / c.need * 100)) + '%';
  const g = sim.goal(); if (g.text !== goalText) { goalText = g.text; $('goal-text').textContent = g.text; icon('goal', g.icon); $('goal').classList.remove('new'); void $('goal').offsetWidth; $('goal').classList.add('new'); } $('goal-bar').hidden = g.k < 0; ($('goal-bar').firstElementChild as HTMLElement).style.width = Math.max(0, g.k) * 100 + '%';
  $('rush').hidden = !fun.rush; if (fun.rush) $('rush').lastElementChild.textContent = `Send ${Math.min(fun.rush.got, fun.rush.need)}/${fun.rush.need}  ${Math.ceil(fun.rush.left)}s`; $('boost').hidden = fun.boost <= 0; if (fun.boost > 0) html('boost', `Cash x2 ${Math.ceil(fun.boost)}s`);
  $('gift').hidden = !sim.giftReady(); const st = sim.startLeft() > 0 && !S.launches; $('start').hidden = !st; if (st) for (const b of $('start').children as any) b.classList.toggle('off', S[b.dataset.k as 'beams'] >= START.each || S.coins < START.cost);
  $('hand').hidden = !!moved || st || !!sim.show || S.launches > 0;
  const key = sim.show ? '' : (sim.offer || []).join(); if (key !== cardsKey) { cardsKey = key; $('cards').hidden = !key; $('cards').innerHTML = (key ? sim.offer : []).map((id, i) => { const d = CARDS.find(q => q.id === id); return `<button class="card" data-c="${id}" style="--c:${COL[i]};animation-delay:${i * 70}ms"><i>${svg(d.icon)}</i><b>${d.name}</b><span>${d.text}</span></button>`; }).join(''); if (key) sfx.pop(); }
}
export const bump = (id: string) => { const e = $(id); e.classList.remove('hit'); void e.offsetWidth; e.classList.add('hit'); };
