/**
 * Enter XR is hidden on phone and tablet browsers (they cannot enter VR) and on
 * compact phone viewports, but stays on desktop and in the Quest browser.
 * Same rule as Wall Tones.
 */
export function enterXrButtonVisible(
  is2D: boolean,
  xrEnabled: boolean,
  compactPhoneViewport: boolean,
  userAgent = '',
): boolean {
  const headset = /Quest|Oculus/i.test(userAgent);
  const mobile = !headset && /iPhone|iPad|iPod|Android/i.test(userAgent);
  return is2D && xrEnabled && !mobile && (!compactPhoneViewport || headset);
}

/** The Quest browser shows "(Flat)" on Start until the player enters VR. */
export function startLabel(is2D: boolean, userAgent = ''): string {
  return is2D && /Quest|Oculus/i.test(userAgent)
    ? 'Start Game (Flat)'
    : 'Start Game';
}
