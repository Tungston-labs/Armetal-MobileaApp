import React, { useCallback, useEffect, useState } from 'react';
import { Dimensions, I18nManager, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import Ionicons from 'react-native-vector-icons/Ionicons';
import styles from './PunchSwipeButton.styles';

const DEFAULT_WIDTH = Math.min(Dimensions.get('window').width - 64, 320);
const BUTTON_HEIGHT = 50;
const THUMB_SIZE = 40;
const LEFT_OFFSET = 5;

const getVisualTheme = (punchedIn, punchFeedback) => {
  if (punchFeedback === 'punch_in') {
    return {
      isSuccess: true,
      label: 'Punch in success',
      trackColors: ['#172347', '#2E4BA8'],
      thumbBg: '#FFFFFF',
      iconName: 'checkmark',
      iconColor: '#18254B',
    };
  }
  if (punchFeedback === 'punch_out') {
    return {
      isSuccess: true,
      label: 'Punch out success',
      trackColors: ['#172347', '#2E4BA8'],
      thumbBg: '#FFFFFF',
      iconName: 'checkmark',
      iconColor: '#18254B',
    };
  }
  if (punchedIn) {
    return {
      isSuccess: false,
      label: 'SWIPE TO PUNCH OUT',
      trackColors: ['#E4580B', '#F16611'],
      thumbBg: '#FFFFFF',
      iconName: 'chevron-forward',
      iconColor: '#E4580B',
    };
  }
  return {
    isSuccess: false,
    label: 'SWIPE TO PUNCH IN',
    trackColors: ['#29439E', '#3858C8'],
    thumbBg: '#F16611',
    iconName: 'chevron-forward',
    iconColor: '#FFFFFF',
  };
};

const PunchSwipeButton = ({
  punchedIn,
  punchFeedback = null,
  onSwipeSuccess,
  width = DEFAULT_WIDTH,
}) => {
  const swipeThreshold = width - THUMB_SIZE - LEFT_OFFSET * 2;
  const translateX = useSharedValue(0);
  const [swiped, setSwiped] = useState(false);

  const theme = getVisualTheme(punchedIn, punchFeedback);

  useEffect(() => {
    if (punchFeedback) {
      translateX.value = withSpring(swipeThreshold);
      setSwiped(false);
    } else {
      translateX.value = withSpring(0);
      setSwiped(false);
    }
  }, [punchFeedback, swipeThreshold, translateX]);

  const handleTrigger = useCallback(() => {
    setSwiped(true);
    onSwipeSuccess?.();

    setTimeout(() => {
      if (!punchFeedback) {
        translateX.value = withSpring(0);
        setSwiped(false);
      }
    }, 450);
  }, [onSwipeSuccess, punchFeedback, translateX]);

  const panGesture = Gesture.Pan()
    .enabled(!punchFeedback)
    .onUpdate((event) => {
      const translation = I18nManager.isRTL
        ? -event.translationX
        : event.translationX;
      translateX.value = Math.min(Math.max(0, translation), swipeThreshold);
    })
    .onEnd((event) => {
      const shouldTrigger =
        translateX.value + event.velocityX * 0.1 > swipeThreshold * 0.7;

      if (shouldTrigger && !swiped) {
        translateX.value = withSpring(swipeThreshold);
        runOnJS(handleTrigger)();
      } else {
        translateX.value = withSpring(0);
      }
    });

  const animatedThumbStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value + LEFT_OFFSET }],
  }));

  return (
    <View style={styles.wrapper}>
      <LinearGradient
        colors={theme.trackColors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={[
          styles.track,
          {
            width,
            height: BUTTON_HEIGHT,
            borderRadius: BUTTON_HEIGHT / 2,
          },
        ]}
      >
        <Text style={[styles.label, theme.isSuccess && styles.successLabel]}>
          {theme.label}
        </Text>

        <GestureDetector gesture={panGesture}>
          <Animated.View
            style={[
              styles.thumb,
              theme.isSuccess && styles.successThumb,
              {
                width: THUMB_SIZE,
                height: THUMB_SIZE,
                borderRadius: THUMB_SIZE / 2,
                backgroundColor: theme.thumbBg,
              },
              animatedThumbStyle,
            ]}
          >
            <Ionicons name={theme.iconName} size={22} color={theme.iconColor} />
          </Animated.View>
        </GestureDetector>
      </LinearGradient>
    </View>
  );
};

export default PunchSwipeButton;
