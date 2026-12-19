import { requireOptionalNativeModule, EventSubscription } from 'expo-modules-core';
import { Platform } from 'react-native';

export type VolumeKeyDirection = 'up' | 'down';

export interface VolumeKeyPressEvent {
  direction: VolumeKeyDirection;
}

export interface FloatingStateEvent {
  count: number;
  isShowing: boolean;
}

export interface FloatingSyncedState {
  count: number;
  zikirId: number;
  dirty: boolean;
  isShowing: boolean;
}

interface NativeVolumeKeyModule {
  setEnabled: (enabled: boolean) => void;
  setImmersiveMode?: (enabled: boolean) => void;
  hasOverlayPermission?: () => boolean;
  requestOverlayPermission?: () => void;
  showFloatingOverlay?: (
    count: number,
    target: number,
    zikirId: number,
    zikirName: string,
    hapticsIntensity: string,
    isNightMode: boolean,
    accentColorHex: string
  ) => boolean;
  hideFloatingOverlay?: () => void;
  getFloatingState?: () => FloatingSyncedState;
  clearFloatingDirty?: () => void;
  minimizeApp?: () => void;
  addListener: (
    eventName: 'onVolumeKeyPress' | 'onFloatingStateChange',
    listener: (event: any) => void
  ) => EventSubscription;
}

const nativeModule = requireOptionalNativeModule<NativeVolumeKeyModule>('VolumeKeyListener');

export const isVolumeKeySupported = (): boolean => nativeModule !== null;

export const isFloatingOverlaySupported = (): boolean =>
  Platform.OS === 'android' && typeof nativeModule?.showFloatingOverlay === 'function';

export const setVolumeKeyEnabled = (enabled: boolean): void => {
  nativeModule?.setEnabled(enabled);
};

export const setImmersiveMode = (enabled: boolean): void => {
  nativeModule?.setImmersiveMode?.(enabled);
};

export const hasOverlayPermission = (): boolean => {
  return nativeModule?.hasOverlayPermission?.() ?? false;
};

export const requestOverlayPermission = (): void => {
  nativeModule?.requestOverlayPermission?.();
};

export const showFloatingOverlay = (params: {
  count: number;
  target: number;
  zikirId: number;
  zikirName: string;
  hapticsIntensity: string;
  isNightMode: boolean;
  accentColorHex: string;
}): boolean => {
  return (
    nativeModule?.showFloatingOverlay?.(
      params.count,
      params.target,
      params.zikirId,
      params.zikirName,
      params.hapticsIntensity,
      params.isNightMode,
      params.accentColorHex
    ) ?? false
  );
};

export const hideFloatingOverlay = (): void => {
  nativeModule?.hideFloatingOverlay?.();
};

export const getFloatingState = (): FloatingSyncedState => {
  return (
    nativeModule?.getFloatingState?.() ?? {
      count: 0,
      zikirId: -1,
      dirty: false,
      isShowing: false,
    }
  );
};

export const clearFloatingDirty = (): void => {
  nativeModule?.clearFloatingDirty?.();
};

export const minimizeApp = (): void => {
  nativeModule?.minimizeApp?.();
};

export const addVolumeKeyListener = (
  listener: (event: VolumeKeyPressEvent) => void
): { remove: () => void } => {
  if (!nativeModule) {
    return { remove: () => {} };
  }
  return nativeModule.addListener('onVolumeKeyPress', listener);
};

export const addFloatingStateListener = (
  listener: (event: FloatingStateEvent) => void
): { remove: () => void } => {
  if (!nativeModule) {
    return { remove: () => {} };
  }
  return nativeModule.addListener('onFloatingStateChange', listener);
};

