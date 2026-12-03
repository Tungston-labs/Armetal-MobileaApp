import React, { useCallback, useState } from 'react';
import { Dimensions, I18nManager, Text, View } from 'react-native';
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

const PunchSwipeButton = ({
  punchedIn,
  onSwipeSuccess,
  width = DEFAULT_WIDTH,
}) => {
  const swipeThreshold = width - THUMB_SIZE - LEFT_OFFSET * 2;
  const translateX = useSharedValue(0);
  const [swiped, setSwiped] = useState(false);

  const title = punchedIn ? 'SWIPE TO PUNCH OUT' : 'SWIPE TO PUNCH IN';
  const successTitle = punchedIn ? 'PUNCHED OUT!' : 'PUNCHED IN!';

  const handleSuccess = useCallback(() => {
    setSwiped(true);
    onSwipeSuccess?.();

    setTimeout(() => {
      translateX.value = withSpring(0);
      runOnJS(setSwiped)(false);
    }, 1400);
  }, [onSwipeSuccess, translateX]);

  const panGesture = Gesture.Pan()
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
        runOnJS(handleSuccess)();
      } else {
        translateX.value = withSpring(0);
      }
    });

  const animatedThumbStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value + LEFT_OFFSET }],
  }));

  return (
    <View style={styles.wrapper}>
      <View
        style={[
          styles.track,
          {
            width,
            height: BUTTON_HEIGHT,
            borderRadius: BUTTON_HEIGHT / 2,
            backgroundColor: '#2D4BA8',
          },
        ]}
      >
        <Text style={styles.label}>{swiped ? successTitle : title}</Text>

        <GestureDetector gesture={panGesture}>
          <Animated.View
            style={[
              styles.thumb,
              {
                width: THUMB_SIZE,
                height: THUMB_SIZE,
                borderRadius: THUMB_SIZE / 2,
                backgroundColor: '#F16611',
              },
              animatedThumbStyle,
            ]}
          >
            <Ionicons name="chevron-forward" size={24} color="#FFFFFF" />
          </Animated.View>
        </GestureDetector>
      </View>
    </View>
  );
};

export default PunchSwipeButton;
