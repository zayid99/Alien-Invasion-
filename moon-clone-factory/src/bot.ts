// A stand-in player that follows the goal arrow like a first-timer: small pauses, a detour now and then.
import { buyStart, coins, goal, input, offer, pick, player, runners, S, show, startLeft, visiblePads, padCost, padAt, fun } from './sim';
let wait = 1.2, tapT = 2.6, seenGoal = '', pickT = 0;
export function resetBot() { wait = 1.2; tapT = 2.6; seenGoal = ''; pickT = 0; }
export function bot(dt: number) {
  input.x = input.z = 0; if (show) return;
  if (startLeft() && S.coins >= 100 && !S.launches) { if ((tapT -= dt) <= 0) { tapT = 2.2; buyStart(S.beams <= S.fast ? 'beams' : 'fast'); } if (S.t < 12) return; }
  if (offer) { if ((pickT += dt) > 2.4) { pick(offer[Math.floor(Math.random() * offer.length)]); pickT = 0; } }
  if ((wait -= dt) > 0) return;
  let g = goal(), t = g.at;
  const gem = visiblePads().find(p => p.gem && S.gems >= padCost(p)); if (gem) t = padAt(gem);
  if (fun.rain > 0) { const r = runners.filter(r => r.kind === 'rain' && r.p.y < 4).sort((a, b) => Math.hypot(a.p.x - player.p.x, a.p.z - player.p.z) - Math.hypot(b.p.x - player.p.x, b.p.z - player.p.z))[0]; if (r) t = [r.p.x, r.p.z]; }
  if (g.text !== seenGoal) { seenGoal = g.text; wait = 0.12 + Math.random() * 0.35; return; }
  if (!t) { const c = coins[0]; if (!c) return; t = [c.p.x, c.p.z]; }
  const dx = t[0] - player.p.x, dz = t[1] - player.p.z, d = Math.hypot(dx, dz); if (d < 0.7) return;
  // steer around machines the simple way: slide along whatever is in front
  input.x = dx / d; input.z = dz / d;
}
