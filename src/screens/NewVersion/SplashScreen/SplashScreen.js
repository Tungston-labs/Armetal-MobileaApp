import React from "react";
import { View, Image, Text, StatusBar } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import styles from "./SplashScreen.styles";

/**
 * Branded splash screen shown during app initialization and session restore.
 */
const SplashScreen = () => {
  return (
    <LinearGradient
      colors={["#2B4298", "#3350B5", "#5874D2"]}
      locations={[0, 0.55, 1]}
      start={{ x: 0.2, y: 0 }}
      end={{ x: 0.85, y: 1 }}
      style={styles.container}
    >
      <StatusBar
        barStyle="light-content"
        translucent
        backgroundColor="transparent"
      />
      <View style={styles.content}>
        <Image
          source={require("../../../../assets/images/adaptive-iconn.png")}
          style={styles.logo}
          resizeMode="contain"
        />
      </View>
    </LinearGradient>
  );
};

export default SplashScreen;
