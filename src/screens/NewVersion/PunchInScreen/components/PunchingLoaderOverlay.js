import React, { useEffect, useRef } from 'react';
import { Animated, Easing, Image, Text, View } from 'react-native';
import styles from './PunchingLoaderOverlay.styles';

const LOGO_SOURCE = require('../../../../../assets/images/logo.png');

const PunchingLoaderOverlay = ({ visible, punchedIn }) => {
  const rotateValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (!visible) {
      rotateValue.stopAnimation();
      rotateValue.setValue(0);
      return;
    }

    rotateValue.setValue(0);
    const loop = Animated.loop(
      Animated.timing(rotateValue, {
        toValue: 1,
        duration: 1000,
        easing: Easing.linear,
        useNativeDriver: true,
      }),
    );
    loop.start();

    return () => loop.stop();
  }, [rotateValue, visible]);

  if (!visible) return null;

  const spin = rotateValue.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <View style={styles.overlay}>
      <View style={styles.logoWrapper}>
        <Image
          source={LOGO_SOURCE}
          style={styles.logoImage}
          resizeMode="contain"
        />
        <Animated.View
          style={[styles.rotatingCircle, { transform: [{ rotate: spin }] }]}
        />
      </View>
      <Text style={styles.statusText}>
        {punchedIn ? 'Punching out...' : 'Punching in...'}
      </Text>
    </View>
  );
};

export default PunchingLoaderOverlay;
