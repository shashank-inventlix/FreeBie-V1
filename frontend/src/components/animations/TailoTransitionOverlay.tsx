import React, { useEffect, useState } from 'react';
import { View, StyleSheet, Dimensions } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSequence,
  withSpring,
  withTiming,
  withDelay,
  Easing,
  runOnJS,
  interpolate,
} from 'react-native-reanimated';
import { BlurView } from 'expo-blur';

const { width, height } = Dimensions.get('window');

const chatIcon = require('../../../assets/vec.png');

// Positioning assumption for the middle tab icon
const ICON_SIZE = 24;
const BOTTOM_BAR_HEIGHT = 84;
const START_Y = height - BOTTOM_BAR_HEIGHT / 2 - ICON_SIZE / 2;
const START_X = width / 2 - ICON_SIZE / 2;
const CENTER_Y = height / 2 - ICON_SIZE / 2;
const CENTER_X = width / 2 - ICON_SIZE / 2;

interface TailoTransitionOverlayProps {
  isTransitioning: boolean;
  onTransitionPeak: () => void;
  onTransitionComplete: () => void;
}

export default function TailoTransitionOverlay({
  isTransitioning,
  onTransitionPeak,
  onTransitionComplete,
}: TailoTransitionOverlayProps) {
  const [isVisible, setIsVisible] = useState(false);

  // Animation Values
  const translateY = useSharedValue(START_Y);
  const translateX = useSharedValue(START_X);
  const scale = useSharedValue(1);
  const scaleY = useSharedValue(1);
  const scaleX = useSharedValue(1);
  const blurIntensity = useSharedValue(0);
  const opacity = useSharedValue(0);

  useEffect(() => {
    if (isTransitioning) {
      setIsVisible(true);
      opacity.value = 1;

      // Reset values
      translateY.value = START_Y;
      translateX.value = START_X;
      scale.value = 1;
      scaleY.value = 1;
      scaleX.value = 1;
      blurIntensity.value = 0;

      // Phase 1: Detach (Lift upward)
      translateY.value = withTiming(START_Y - 50, { duration: 250, easing: Easing.out(Easing.ease) });

      // Phase 2: Jump (Squash and Stretch)
      scaleY.value = withSequence(
        withTiming(1.2, { duration: 150 }), // Stretch up
        withTiming(0.8, { duration: 150 }), // Squash down
        withSpring(1, { damping: 10, stiffness: 100 }) // Settle
      );
      scaleX.value = withSequence(
        withTiming(0.8, { duration: 150 }), // Thin out
        withTiming(1.2, { duration: 150 }), // Widen
        withSpring(1, { damping: 10, stiffness: 100 }) // Settle
      );

      // Phase 3: Center Focus & Blur
      setTimeout(() => {
        translateY.value = withSpring(CENTER_Y, { damping: 14, stiffness: 90 });
        scale.value = withSpring(3, { damping: 15, stiffness: 80 });
        blurIntensity.value = withTiming(20, { duration: 500 });
      }, 400);

      // Phase 4: Forward Zoom
      setTimeout(() => {
        // Accelerating zoom curve
        scale.value = withTiming(100, {
          duration: 600,
          easing: Easing.in(Easing.exp),
        }, (finished) => {
          if (finished) {
            runOnJS(onTransitionPeak)();
            
            // Phase 5: Fade out overlay after screen transit
            opacity.value = withDelay(300, withTiming(0, { duration: 300 }, (f) => {
              if (f) {
                runOnJS(setIsVisible)(false);
                runOnJS(onTransitionComplete)();
              }
            }));
          }
        });
      }, 1000);
    }
  }, [isTransitioning]);

  const animatedIconStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { translateX: translateX.value },
        { translateY: translateY.value },
        { scale: scale.value },
        { scaleX: scaleX.value },
        { scaleY: scaleY.value },
      ],
      opacity: opacity.value,
    };
  });

  const animatedBlurStyle = useAnimatedStyle(() => {
    return {
      opacity: interpolate(blurIntensity.value, [0, 20], [0, 1]),
    };
  });

  if (!isVisible) return null;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      {/* Dynamic Blur Layer */}
      <Animated.View style={[StyleSheet.absoluteFill, animatedBlurStyle]}>
        <BlurView intensity={20} tint="light" style={StyleSheet.absoluteFill} />
        {/* Semi-transparent white overlay to wash out the background */}
        <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(255,255,255,0.7)' }]} />
      </Animated.View>

      {/* Tailo Avatar Icon */}
      <Animated.Image
        source={chatIcon}
        style={[
          {
            position: 'absolute',
            width: ICON_SIZE,
            height: ICON_SIZE,
            tintColor: '#111111',
          },
          animatedIconStyle,
        ]}
        resizeMode="contain"
      />
    </View>
  );
}
