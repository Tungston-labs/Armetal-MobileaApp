
import React, { useEffect, useState, useCallback } from "react";
import { Provider, useDispatch } from "react-redux";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { enableScreens } from "react-native-screens";
import { store } from "./src/redux/store";
import Toast from "react-native-toast-message";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import Navigation from "./src/navigation/navigation";
import { restoreSession } from "./src/redux/features/authSlice";
import * as Notifications from "expo-notifications";
import * as SplashScreen from "expo-splash-screen";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { DeviceEventEmitter, DevSettings, Platform } from "react-native";
import { startBackgroundTracking, ensureOfflineSyncListener } from "./src/services/locationService";



import {
  useFonts,
  Raleway_400Regular,
  Raleway_500Medium,
  Raleway_700Bold,
} from "@expo-google-fonts/raleway";

import {
  Montserrat_400Regular,
  Montserrat_500Medium,
  Montserrat_700Bold,
  Montserrat_800ExtraBold,
} from "@expo-google-fonts/montserrat";

import {
  Poppins_400Regular,
  Poppins_500Medium,
  Poppins_600SemiBold,
  Poppins_700Bold,
} from "@expo-google-fonts/poppins";
enableScreens();

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,    
    shouldShowBanner: true,  
    shouldShowList: true,    
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

if (Platform.OS === "android") {
  Notifications.setNotificationChannelAsync("default", {
    name: "default",
    importance: Notifications.AndroidImportance.MAX,
    sound: "default",
  });
}
const InitAuth = ({ children }) => {
  const dispatch = useDispatch();

  useEffect(() => {
    const init = async () => {
      await dispatch(restoreSession());

      ensureOfflineSyncListener();

      const punchedIn = await AsyncStorage.getItem("punchedIn");
      const employeeId = await AsyncStorage.getItem("employeeId");
      const sessionId = await AsyncStorage.getItem("sessionId");

      if (punchedIn === "true" && employeeId && sessionId) {
        console.log("🔄 Restoring background tracking after restart…");
        const ok = await startBackgroundTracking({ employeeId, sessionId });
        if (!ok) console.warn("⚠ Background tracking failed to start");
      }
    };

    init();
  }, [dispatch]);

  return children;
};


const App = () => {
  const [appReady, setAppReady] = useState(false);

  const [fontsLoaded] = useFonts({
    Raleway_400Regular,
    Raleway_500Medium,
    Raleway_700Bold,
    Montserrat_400Regular,
    Montserrat_500Medium,
    Montserrat_700Bold,
    Montserrat_800ExtraBold,
      Poppins_400Regular,     
  Poppins_500Medium,       
  Poppins_600SemiBold,    
  Poppins_700Bold, 
  });
useEffect(() => {
  if (Platform.OS !== "android") return;

  const subscription = DeviceEventEmitter.addListener(
    "FORCE_APP_RELOAD",
    () => {
      console.log("🔄 Native event received → Reloading app");
      DevSettings.reload();
    }
  );

  return () => subscription.remove();
}, []);


  useEffect(() => {
    const prepare = async () => {
      try {
        await Notifications.requestPermissionsAsync();
      } catch (e) {
        console.warn("Notification permission error:", e);
      } finally {
        if (fontsLoaded) setAppReady(true);
      }
    };

    prepare();
  }, [fontsLoaded]);

  const onLayoutRootView = useCallback(async () => {
    if (appReady) await SplashScreen.hideAsync();
  }, [appReady]);

  if (!appReady) return null;


  return (
    <Provider store={store}>
      <GestureHandlerRootView style={{ flex: 1 }} onLayout={onLayoutRootView}>
        <SafeAreaProvider>
          <InitAuth>
            <Navigation />
            <Toast />
          </InitAuth>
        </SafeAreaProvider>
      </GestureHandlerRootView>
    </Provider>
  );
};

export default App;
