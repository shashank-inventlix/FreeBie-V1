import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform, Dimensions } from 'react-native';
import { Layers, X } from 'lucide-react-native';
import { useMapSettings } from '../../store/useMapSettings';
import { MAP_THEMES } from '../../constants/mapThemes';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { useSharedValue, useAnimatedStyle, withSpring, runOnJS, interpolate, Extrapolation } from 'react-native-reanimated';
import { BlurView } from 'expo-blur';

const { width } = Dimensions.get('window');

const SPRING_CONFIG = { damping: 20, stiffness: 150, mass: 1 };
const MAX_WIDTH = width;
const MIN_WIDTH = 52;
const MAX_HEIGHT = 350;
const MIN_HEIGHT = 52;
const MIN_BOTTOM = 120; // Above tracker sheet
const MIN_RIGHT = 20;

export default function MapStyleSelector() {
  const { currentTheme, setMapTheme } = useMapSettings();
  
  // 1 = minimized, 0 = expanded
  const progress = useSharedValue(1);

  const expandPanel = () => {
    progress.value = withSpring(0, SPRING_CONFIG);
  };

  const panGesture = Gesture.Pan()
    .onChange((event) => {
      if (event.translationY > 0) {
        progress.value = Math.max(0, event.translationY / (MAX_HEIGHT - MIN_HEIGHT));
      }
    })
    .onEnd((event) => {
      if (event.translationY > 50 || event.velocityY > 500) {
        progress.value = withSpring(1, SPRING_CONFIG);
      } else {
        progress.value = withSpring(0, SPRING_CONFIG);
      }
    });

  const tapGesture = Gesture.Tap().onEnd(() => {
    if (progress.value > 0.5) {
      runOnJS(expandPanel)();
    }
  });

  const composedGesture = Gesture.Race(panGesture, tapGesture);

  const bottomSheetStyle = useAnimatedStyle(() => ({
    width: interpolate(progress.value, [0, 1], [MAX_WIDTH, MIN_WIDTH], Extrapolation.CLAMP),
    height: interpolate(progress.value, [0, 1], [MAX_HEIGHT, MIN_HEIGHT], Extrapolation.CLAMP),
    borderRadius: interpolate(progress.value, [0, 1], [24, MIN_WIDTH / 2], Extrapolation.CLAMP),
    bottom: interpolate(progress.value, [0, 1], [0, MIN_BOTTOM], Extrapolation.CLAMP),
    right: interpolate(progress.value, [0, 1], [0, MIN_RIGHT], Extrapolation.CLAMP),
  }));

  const contentOpacityStyle = useAnimatedStyle(() => {
    const isVisible = progress.value < 0.5;
    return {
      opacity: interpolate(progress.value, [0.8, 1], [1, 0], Extrapolation.CLAMP),
      pointerEvents: isVisible ? 'auto' : 'none',
      display: progress.value > 0.99 ? 'none' : 'flex',
    };
  });

  const bubbleOpacityStyle = useAnimatedStyle(() => {
    const isVisible = progress.value > 0.5;
    return {
      opacity: interpolate(progress.value, [0, 0.2], [0, 1], Extrapolation.CLAMP),
      pointerEvents: isVisible ? 'auto' : 'none',
    };
  });

  return (
    <GestureDetector gesture={composedGesture}>
      <Animated.View style={[styles.bottomSheet, bottomSheetStyle]}>
        
        {/* Expanded Sheet Content */}
        <Animated.View style={[styles.sheetContent, contentOpacityStyle]}>
          <View style={styles.sheetHandle} />
          
          <View style={styles.sheetHeader}>
            <Text style={styles.sheetTitle}>Map Layers</Text>
            <TouchableOpacity onPress={() => { progress.value = withSpring(1, SPRING_CONFIG); }}>
              <X size={24} color="#111" />
            </TouchableOpacity>
          </View>

          <View style={styles.section}>
            <View style={styles.styleGrid}>
              {Object.values(MAP_THEMES).map((theme) => (
                <TouchableOpacity
                  key={theme.id}
                  style={[
                    styles.styleCard,
                    currentTheme === theme.id && styles.styleCardActive,
                  ]}
                  onPress={() => setMapTheme(theme.id)}
                  activeOpacity={0.7}
                >
                  <Text
                    style={[
                      styles.styleName,
                      currentTheme === theme.id && styles.styleNameActive,
                    ]}
                  >
                    {theme.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </Animated.View>

        {/* Minimized Bubble Icon */}
        <Animated.View style={[styles.bubbleContainer, bubbleOpacityStyle]}>
          {Platform.OS === 'ios' ? (
            <BlurView intensity={80} tint="light" style={styles.blurContainer}>
              <Layers size={22} color="#111" />
            </BlurView>
          ) : (
            <View style={styles.solidContainer}>
              <Layers size={22} color="#111" />
            </View>
          )}
        </Animated.View>

      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  bottomSheet: {
    position: 'absolute',
    backgroundColor: '#FFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 101, // Higher than track-order to prevent clipping when both expand
    zIndex: 0,
    overflow: 'hidden',
  },
  sheetContent: {
    paddingTop: 12,
    paddingHorizontal: 24,
    paddingBottom: Platform.OS === 'ios' ? 34 : 24,
    width: MAX_WIDTH,
    height: MAX_HEIGHT,
    position: 'absolute',
    top: 0,
    left: 0,
  },
  bubbleContainer: {
    position: 'absolute',
    width: MIN_WIDTH,
    height: MIN_HEIGHT,
    top: 0,
    left: 0,
    overflow: 'hidden',
    borderRadius: MIN_WIDTH / 2,
  },
  blurContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  solidContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.9)',
  },
  sheetHandle: {
    width: 40,
    height: 4,
    backgroundColor: '#E5E5E5',
    borderRadius: 2,
    alignSelf: 'center',
    marginBottom: 20,
  },
  sheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  sheetTitle: {
    fontSize: 20,
    fontFamily: 'Inter_700Bold',
    color: '#111',
  },
  section: {
    marginBottom: 16,
  },
  styleGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  styleCard: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#F0F0F0',
    backgroundColor: '#FAFAFA',
  },
  styleCardActive: {
    borderColor: '#111',
    backgroundColor: '#F9F9F9',
  },
  styleName: {
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
    color: '#555',
  },
  styleNameActive: {
    color: '#111',
    fontFamily: 'Inter_600SemiBold',
  },
});
