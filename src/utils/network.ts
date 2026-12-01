import NetInfo, {NetInfoState} from '@react-native-community/netinfo';

export function isNetInfoOnline(state: NetInfoState): boolean {
  if (state.isInternetReachable != null) {
    return Boolean(state.isConnected && state.isInternetReachable);
  }
  return Boolean(state.isConnected);
}

export async function isDeviceOnline(): Promise<boolean> {
  const state = await NetInfo.fetch();
  return isNetInfoOnline(state);
}

/** Subscribe to connectivity changes. Returns unsubscribe. */
export function subscribeToConnectivity(
  onChange: (online: boolean) => void,
): () => void {
  return NetInfo.addEventListener(state => {
    onChange(isNetInfoOnline(state));
  });
}
