import React, { useEffect, useState, useRef } from 'react';
import { Modal, StyleSheet, Text, View, Dimensions, Animated } from 'react-native';

import { useTheme } from '../../../hooks/useTheme';
import { Image } from 'expo-image';
import { StatusBar } from 'expo-status-bar';
import MetallicShimmerText from '../../../components/ui/MetallicShimmerText';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

interface AITransitionOverlayProps {
  visible: boolean;
  steps?: string[];
}

const DEFAULT_LOADING_STEPS = [
  'Preparing image...',
  'Analyzing garment...',
  'Generating try-on...',
  'Refining output...',
  'Finalizing result...',
];

export const AITransitionOverlay: React.FC<AITransitionOverlayProps> = ({ visible, steps = DEFAULT_LOADING_STEPS }) => {
  const { colors, isDark } = useTheme();
  const [currentStep, setCurrentStep] = useState(0);

  // Animation Values
  const centerScaleAnim = useRef(new Animated.Value(0.95)).current;
  const centerOpacityAnim = useRef(new Animated.Value(0.6)).current;

  // Cycle through loading steps & breathing animation
  useEffect(() => {
    if (!visible) {
      setCurrentStep(0);
      return;
    }

    // Breathing Animation Loop
    Animated.loop(
      Animated.parallel([
        Animated.sequence([
          Animated.timing(centerScaleAnim, { toValue: 1.05, duration: 1500, useNativeDriver: true }),
          Animated.timing(centerScaleAnim, { toValue: 0.95, duration: 1500, useNativeDriver: true }),
        ]),
        Animated.sequence([
          Animated.timing(centerOpacityAnim, { toValue: 1, duration: 1500, useNativeDriver: true }),
          Animated.timing(centerOpacityAnim, { toValue: 0.6, duration: 1500, useNativeDriver: true }),
        ])
      ])
    ).start();

    // Step transition interval
    const interval = setInterval(() => {
      setCurrentStep((prev) => {
        if (prev < steps.length - 1) {
          return prev + 1;
        }
        return steps.length - 1; // Stay on last step
      });
    }, 2500);

    return () => {
      clearInterval(interval);
    };
  }, [visible, steps]);

  if (!visible) return null;

  return (
    <Modal transparent visible={visible} animationType="fade">
      <StatusBar style="light" backgroundColor="transparent" translucent />
      <View style={styles.container}>
        {/* Solid Dark Background */}
        <View style={[StyleSheet.absoluteFillObject, { backgroundColor: '#191919' }]} />

        {/* Vector Strips */}
        <View style={StyleSheet.absoluteFill} pointerEvents="none">
          <Image source={require('../../../../assets/Vector.png')} style={[styles.vectorStrip, styles.strip1]} contentFit="contain" />
          <Image source={require('../../../../assets/Vector.png')} style={[styles.vectorStrip, styles.strip2]} contentFit="contain" />
          <Image source={require('../../../../assets/Vector.png')} style={[styles.vectorStrip, styles.strip3]} contentFit="contain" />
        </View>

        <View style={styles.content}>
          <View style={styles.logoContainer}>
            <Animated.View
              style={{
                transform: [{ scale: centerScaleAnim }],
                opacity: centerOpacityAnim,
              }}
            >
              <Image
                source={require('../../../../assets/vec.png')}
                style={styles.vectorLogo}
                contentFit="contain"
              />
            </Animated.View>
          </View>

          <View style={styles.stepsContainer}>
            {steps[currentStep] && (
              <View style={styles.stepRow}>
                <MetallicShimmerText 
                  text={steps[currentStep]} 
                  style={styles.activeStepText}
                  isActive={true} 
                />
              </View>
            )}
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  content: { alignItems: 'center', justifyContent: 'center', paddingHorizontal: 30, zIndex: 10, width: '100%' },
  logoContainer: { width: 140, height: 140, alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  vectorLogo: { width: 104, height: 104, tintColor: '#FFFFFF' },
  stepsContainer: { alignItems: 'center', width: '100%', marginTop: 20 },
  stepRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  activeStepText: { fontSize: 18, fontWeight: '600', fontFamily: 'Mona-Sans', letterSpacing: 0.5 },
  vectorStrip: {
    position: "absolute",
    opacity: 0.08,
    zIndex: 0,
    width: SCREEN_WIDTH * 2,
    height: SCREEN_HEIGHT * 1.2,
    left: -SCREEN_WIDTH * 0.5,
  },
  strip1: { top: "15%", transform: [{ rotate: "15deg" }] },
  strip2: { top: "20%", transform: [{ rotate: "17deg" }] },
  strip3: { top: "25%", transform: [{ rotate: "18deg" }] },
});

export default AITransitionOverlay;
