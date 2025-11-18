import NetInfo from "@react-native-community/netinfo";

export const checkNetworkConnectivity = async (): Promise<boolean> => {
  const state = await NetInfo.fetch();
  return state.isConnected ?? false;
};

export const waitForNetwork = async (
  timeout: number = 10000
): Promise<boolean> => {
  return new Promise((resolve) => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      if (state.isConnected) {
        unsubscribe();
        resolve(true);
      }
    });
    setTimeout(() => {
      unsubscribe();
      resolve(false);
    }, timeout);
  });
};
