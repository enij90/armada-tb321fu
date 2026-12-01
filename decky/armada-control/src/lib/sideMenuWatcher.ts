import { suspendSwipeGestures } from "../backend";

// Gamescope's edge swipes toggle the Steam menus, so a drag inside an open
// side menu (a quick access slider moved toward the edge) would close it:
// keep them off while one is open.
export function registerSideMenuWatcher(): () => void {
  // Unknown until the first poll: a Steam restart with a menu open leaves the
  // gestures suspended in gamescope, so always send the state once.
  let menuOpen: boolean | null = null;
  const timer = window.setInterval(() => {
    const store = (window as any).SteamUIStore?.ActiveWindowInstance?.MenuStore;
    if (!store) return;
    const open = Number(store.m_eOpenSideMenu ?? 0) !== 0;
    if (open === menuOpen) return;
    menuOpen = open;
    suspendSwipeGestures(open).catch(() => {});
  }, 250);
  return () => {
    window.clearInterval(timer);
    if (menuOpen) suspendSwipeGestures(false).catch(() => {});
  };
}
