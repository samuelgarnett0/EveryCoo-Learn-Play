import { Capacitor } from '@capacitor/core';
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';
import { getState } from './store.js';

export const isNative = Capacitor.isNativePlatform();

export function haptic(kind = 'light') {
  if (!getState().settings.haptics) return;
  try {
    if (!isNative) { navigator.vibrate?.(kind === 'heavy' ? 25 : 8); return; }
    if (kind === 'success') Haptics.notification({ type: NotificationType.Success });
    else Haptics.impact({ style: kind === 'heavy' ? ImpactStyle.Heavy : kind === 'medium' ? ImpactStyle.Medium : ImpactStyle.Light });
  } catch { /* ignore */ }
}
