// One set of drawn icons, used by the buttons (inline SVG) and by the circles on the floor (canvas).
const I: Record<string, string> = {
  coin: '<circle cx="12" cy="12" r="10" fill="#ffc52e"/><circle cx="12" cy="12" r="6.6" fill="#ffe27a"/><path d="M12 7.6l1.4 2.9 3.1.4-2.3 2.2.6 3.1-2.8-1.5-2.8 1.5.6-3.1-2.3-2.2 3.1-.4z" fill="#ffb000"/>',
  gem: '<path d="M6.5 3.5h11L22 9.4 12 21.5 2 9.4z" fill="#57c3ff"/><path d="M6.5 3.5L9 9.4h6l2.5-5.900z" fill="#b9e8ff"/><path d="M9 9.400L12 21.500l3-12.100z" fill="#8bd8ff"/>',
  tray: '<rect x="3" y="15" width="18" height="4" rx="2" fill="#ffd23f"/><rect x="6" y="9.5" width="5.5" height="5" rx="1.5" fill="#ff6a55"/><rect x="12.5" y="9.5" width="5.5" height="5" rx="1.5" fill="#57c3ff"/><rect x="9" y="3.8" width="6" height="5" rx="1.5" fill="#3fc36b"/>',
  helper: '<ellipse cx="12" cy="14" rx="8" ry="7.4" fill="#b8c6d9"/><ellipse cx="8.6" cy="14.6" rx="2.1" ry="3" fill="#15102e" transform="rotate(-18 8.6 14.6)"/><ellipse cx="15.4" cy="14.6" rx="2.1" ry="3" fill="#15102e" transform="rotate(18 15.4 14.6)"/><path d="M4 10.500a8 7 0 0 1 16 0z" fill="#ffd23f"/><rect x="2.5" y="9.3" width="19" height="2.6" rx="1.3" fill="#ffb92e"/>',
  vat: '<rect x="6" y="5" width="12" height="14" rx="3" fill="#d7fbe9"/><path d="M6 11h12v5a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3z" fill="#9be03f"/><rect x="4.5" y="2.8" width="15" height="3.6" rx="1.8" fill="#21c4c0"/><rect x="4.5" y="18" width="15" height="3.6" rx="1.8" fill="#21c4c0"/>',
  pod: '<path d="M12 1.800c4 3 5 7 5 10.700v4.500H7v-4.500c0-3.7 1-7.7 5-10.700z" fill="#fff" stroke="#c9c3ea" stroke-width=".6"/><path d="M12 1.800c2.3 1.7 3.6 3.8 4.3 5.900H7.700C8.4 5.6 9.7 3.5 12 1.800z" fill="#ff6a55"/><circle cx="12" cy="11.3" r="2.3" fill="#57c3ff"/><path d="M7 12.500L3.5 17v3L7 17.600zM17 12.500l3.5 4.500v3L17 17.600z" fill="#ff6a55"/><path d="M9.5 18h5L12 22.500z" fill="#ffd23f"/>',
  tube: '<path d="M3.5 19v-6a8.5 8.5 0 0 1 17 0v6" fill="none" stroke="#57c3ff" stroke-width="5" stroke-linecap="round"/><path d="M3.5 19v-6a8.5 8.5 0 0 1 17 0v6" fill="none" stroke="#d3f0ff" stroke-width="1.6" stroke-linecap="round"/><circle cx="12" cy="4.7" r="2.2" fill="#ffd23f"/>',
  drone: '<rect x="1" y="6" width="9" height="2.4" rx="1.2" fill="#57c3ff"/><rect x="14" y="6" width="9" height="2.4" rx="1.2" fill="#57c3ff"/><ellipse cx="12" cy="13" rx="7" ry="6" fill="#fff" stroke="#c9c3ea" stroke-width=".6"/><circle cx="12" cy="13" r="3" fill="#2a2350"/><path d="M9 19.500h6l-3 3z" fill="#ffc52e"/>',
  key: '<circle cx="8" cy="8" r="5.5" fill="#ffc52e"/><circle cx="8" cy="8" r="2.2" fill="#fff"/><path d="M11 12.500l8 8M16 17l2.5-2.500M18.5 19.500l2-2" stroke="#ffc52e" stroke-width="3" stroke-linecap="round"/>',
  cash: '<rect x="2" y="6" width="20" height="12" rx="3" fill="#3fc36b"/><rect x="4" y="8" width="16" height="8" rx="2" fill="#7be59a"/><circle cx="12" cy="12" r="3" fill="#fff"/>',
  speed: '<path d="M13.5 1.500L4 13.500h6.500L9 22.5 20 9.500h-7z" fill="#ffd23f" stroke="#ffb000" stroke-width=".8" stroke-linejoin="round"/>',
  beam: '<path d="M8.5 8h7l4.5 13H4z" fill="#8ff0c8" opacity=".8"/><ellipse cx="12" cy="7" rx="9" ry="3.2" fill="#8c62ff"/><path d="M7.5 6a4.5 4 0 0 1 9 0z" fill="#57c3ff"/>',
  gift: '<rect x="3.5" y="9.5" width="17" height="12" rx="2.5" fill="#ff8fc0"/><rect x="2.5" y="7" width="19" height="4.6" rx="2" fill="#ff6a9f"/><rect x="10" y="7" width="4" height="14.5" fill="#fff"/><path d="M12 7C9 1 4.5 3.5 6.5 6.2 7.5 7.4 12 7 12 7zM12 7c3-6 7.5-3.5 5.5-.800C16.5 7.4 12 7 12 7z" fill="#ffd23f"/>',
  sound: '<path d="M3 9.500h4L12.5 5v14L7 14.500H3z" fill="currentColor"/><path d="M15.5 8.500a5 5 0 0 1 0 7M18 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
  mute: '<path d="M3 9.500h4L12.5 5v14L7 14.500H3z" fill="currentColor"/><path d="M16 9.500l5 5M21 9.500l-5 5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
  flag: '<rect x="4" y="2.5" width="2.4" height="19" rx="1.2" fill="#9aa6c2"/><path d="M6.4 3.500h13l-3 4.3 3 4.300h-13z" fill="#3fc36b"/>',
};
export const svg = (n: string) => `<svg viewBox="0 0 24 24" aria-hidden="true">${I[n] || I.coin}</svg>`;
export const IMG: Record<string, HTMLImageElement> = {};
export const loadIcons = () => Promise.all(Object.keys(I).map(n => new Promise<void>(res => {
  const i = new Image(96, 96); i.onload = i.onerror = () => res(); i.src = 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="96" height="96" viewBox="0 0 24 24">${I[n]}</svg>`); IMG[n] = i;
})));
export const fmt = (n: number) => { n = Math.floor(n + 1e-6); if (n < 1000) return '' + n; const u = ['K', 'M', 'B', 'T']; let i = -1; do { n /= 1000; i++; } while (n >= 1000 && i < 3); return (n < 10 ? n.toFixed(2) : n < 100 ? n.toFixed(1) : Math.floor(n)).toString().replace(/\.0+$|(\.\d)0$/, '$1') + u[i]; };
