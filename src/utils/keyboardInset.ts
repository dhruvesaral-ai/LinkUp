import { Dimensions, type KeyboardEvent, Platform } from 'react-native';

/**
 * Gboard and other IMEs often report a height that excludes the bottom
 * toolbar row (mic, emoji, settings). Extra inset keeps the composer visible.
 */
const ANDROID_IME_TOOLBAR_SLOP = 52;

export function keyboardOverlapPx(event: KeyboardEvent): number {
  const { height, screenY } = event.endCoordinates;

  if (Platform.OS !== 'android') {
    return height;
  }

  const windowHeight = Dimensions.get('window').height;
  const fromTopOfKeyboard = Math.max(0, windowHeight - screenY);
  return Math.max(height, fromTopOfKeyboard) + ANDROID_IME_TOOLBAR_SLOP;
}