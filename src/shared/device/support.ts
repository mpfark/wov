/** Smallest supported device: a large tablet. Phones (short side < 768 CSS px) are refused. */
export const MIN_SUPPORTED_SHORT_SIDE = 768;

export function isUnsupportedDevice({ screenWidth, screenHeight }: { screenWidth: number; screenHeight: number }): boolean {
  return Math.min(screenWidth, screenHeight) < MIN_SUPPORTED_SHORT_SIDE;
}

export function isCurrentDeviceUnsupported(): boolean {
  if (typeof window === 'undefined' || !window.screen) return false;
  return isUnsupportedDevice({ screenWidth: window.screen.width, screenHeight: window.screen.height });
}
