// CrazyGames SDK v3. In any other build every call does nothing.
declare const __CRAZY__: boolean;
let sdk: any = null, playing = false; const KEY = 'moon-clone-factory'; const safe = (f: () => void) => { try { f(); } catch { /* the game goes on without the SDK */ } };
export const platform = {
  onMute: null as null | ((m: boolean) => void),
  async init() {
    if (!__CRAZY__) return;
    try { await new Promise<void>((ok, no) => { const s = document.createElement('script'); s.src = 'https://sdk.crazygames.com/crazygames-sdk-v3.js'; s.onload = () => ok(); s.onerror = () => no(); document.head.appendChild(s); setTimeout(no, 5000); });
      const k = (window as any).CrazyGames.SDK; await k.init(); sdk = k; safe(() => sdk.game.loadingStart()); safe(() => sdk.game.addSettingsChangeListener((s: any) => platform.onMute?.(!!s?.muteAudio))); } catch { sdk = null; }
  },
  muted: () => { try { return !!sdk?.game?.settings?.muteAudio; } catch { return false; } },
  loaded: () => safe(() => sdk?.game.loadingStop()), play: () => { if (!playing) { playing = true; safe(() => sdk?.game.gameplayStart()); } }, stop: () => { if (playing) { playing = false; safe(() => sdk?.game.gameplayStop()); } }, happy: () => safe(() => sdk?.game.happytime()),
  load(): string | null { let a: string = null, b: string = null; safe(() => { a = sdk?.data?.getItem(KEY) ?? null; }); safe(() => { b = localStorage.getItem(KEY); }); const at = (s: string) => { try { return JSON.parse(s).at || 0; } catch { return -1; } }; return at(a) > at(b) ? a : b ?? a; },
  save(s: string) { safe(() => localStorage.setItem(KEY, s)); safe(() => sdk?.data?.setItem(KEY, s)); },
  clear() { safe(() => localStorage.removeItem(KEY)); safe(() => sdk?.data?.removeItem(KEY)); },
};
