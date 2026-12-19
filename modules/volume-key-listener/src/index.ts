import { requireOptionalNativeModule, EventSubscription } from 'expo-modules-core';

export type VolumeKeyDirection = 'up' | 'down';

export interface VolumeKeyPressEvent {
  direction: VolumeKeyDirection;
}

interface NativeVolumeKeyModule {
  setEnabled: (enabled: boolean) => void;
  setImmersiveMode?: (enabled: boolean) => void;
  addListener: (
    eventName: 'onVolumeKeyPress',
    listener: (event: VolumeKeyPressEvent) => void
  ) => EventSubscription;
}

const nativeModule = requireOptionalNativeModule<NativeVolumeKeyModule>('VolumeKeyListener');

export const isVolumeKeySupported = (): boolean => nativeModule !== null;

export const setVolumeKeyEnabled = (enabled: boolean): void => {
  nativeModule?.setEnabled(enabled);
};

export const setImmersiveMode = (enabled: boolean): void => {
  nativeModule?.setImmersiveMode?.(enabled);
};

export const addVolumeKeyListener = (
  listener: (event: VolumeKeyPressEvent) => void
): { remove: () => void } => {
  if (!nativeModule) {
    return { remove: () => {} };
  }
  return nativeModule.addListener('onVolumeKeyPress', listener);
};

