import { describe, it, expect } from 'vitest';
import { isUnsupportedDevice } from '../support';

describe('supported devices', () => {
  it('refuses a portrait phone', () => expect(isUnsupportedDevice({ screenWidth: 390, screenHeight: 844 })).toBe(true));
  it('refuses a landscape phone', () => expect(isUnsupportedDevice({ screenWidth: 844, screenHeight: 390 })).toBe(true));
  it('allows an iPad mini in portrait', () => expect(isUnsupportedDevice({ screenWidth: 768, screenHeight: 1024 })).toBe(false));
  it('allows a tablet in landscape', () => expect(isUnsupportedDevice({ screenWidth: 1024, screenHeight: 768 })).toBe(false));
  it('allows a desktop screen', () => expect(isUnsupportedDevice({ screenWidth: 1920, screenHeight: 1080 })).toBe(false));
});
