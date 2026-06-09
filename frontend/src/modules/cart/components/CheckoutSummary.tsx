import React from 'react';
import { View, Text, StyleSheet, Dimensions, Platform } from 'react-native';
import { Feather } from '@expo/vector-icons';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withSpring, 
  withTiming, 
  interpolate, 
  Extrapolation,
  runOnJS
} from 'react-native-reanimated';
import { formatCurrency } from '../../../utils/formatters';
import useTheme from '../../../hooks/useTheme';

const { width, height } = Dimensions.get('window');

// Define spring configurations for a premium, Apple-like feel
const SPRING_CONFIG = {
  damping: 20,
  stiffness: 150,
  mass: 1,
  overshootClamping: false,
  restDisplacementThreshold: 0.01,
  restSpeedThreshold: 0.01,
};

// Sizes
const MAX_WIDTH = width;
const MIN_WIDTH = 64;
const MAX_HEIGHT = 260; // Approximate expanded height
const MIN_HEIGHT = 62;
const PADDING_BOTTOM = Platform.OS === 'ios' ? 24 : 16;
// Minimized position offsets (above the tab bar which is around 84px high)
const MIN_BOTTOM_OFFSET = 20; // Increased to move vertically above
const MIN_RIGHT_OFFSET = 16;

interface CheckoutSummaryProps {
  totalAmount: number;
  vat: number;
  shippingFee: number;
  grandTotal: number;
  onCheckout: () => void;
}

export const CheckoutSummary: React.FC<CheckoutSummaryProps> = ({
  totalAmount,
  vat,
  shippingFee,
  grandTotal,
  onCheckout
}) => {
  const { colors } = useTheme();

  // 0 = fully expanded, 1 = fully minimized
  const progress = useSharedValue(0);
  // Track vertical swipe gesture
  const translationY = useSharedValue(0);

  const handleCheckout = () => {
    // Only allow checkout if expanded
    if (progress.value === 0) {
      onCheckout();
    }
  };

  const expandPanel = () => {
    progress.value = withSpring(0, SPRING_CONFIG);
  };

  const panGesture = Gesture.Pan()
    .onChange((event) => {
      // Only handle downward swipes when expanded
      if (progress.value === 0 && event.translationY > 0) {
        // Map translation to progress (0 to 1) based on an arbitrary threshold (e.g., 100px)
        const p = Math.min(event.translationY / 150, 1);
        progress.value = p;
      }
    })
    .onEnd((event) => {
      if (event.translationY > 50 || event.velocityY > 500) {
        // Complete the minimization
        progress.value = withSpring(1, SPRING_CONFIG);
      } else {
        // Snap back to expanded
        progress.value = withSpring(0, SPRING_CONFIG);
      }
    });

  const tapGesture = Gesture.Tap()
    .onStart(() => {
      if (progress.value === 1) {
        runOnJS(expandPanel)();
      }
    });

  const composedGesture = Gesture.Race(panGesture, tapGesture);

  const containerStyle = useAnimatedStyle(() => {
    return {
      width: interpolate(progress.value, [0, 1], [MAX_WIDTH, MIN_WIDTH], Extrapolation.CLAMP),
      height: interpolate(progress.value, [0, 1], [MAX_HEIGHT, MIN_HEIGHT], Extrapolation.CLAMP),
      borderRadius: interpolate(progress.value, [0, 1], [24, MIN_WIDTH / 2], Extrapolation.CLAMP),
      bottom: interpolate(progress.value, [0, 1], [0, MIN_BOTTOM_OFFSET], Extrapolation.CLAMP),
      right: interpolate(progress.value, [0, 1], [0, MIN_RIGHT_OFFSET], Extrapolation.CLAMP),
      shadowOpacity: interpolate(progress.value, [0, 1], [0.05, 0.15], Extrapolation.CLAMP),
      shadowRadius: interpolate(progress.value, [0, 1], [12, 16], Extrapolation.CLAMP),
      elevation: interpolate(progress.value, [0, 1], [10, 8], Extrapolation.CLAMP),
      borderWidth: interpolate(progress.value, [0, 1], [1.2, 0], Extrapolation.CLAMP),
      borderBottomWidth: 0,
      borderColor: colors.border,
    };
  });

  const contentOpacityStyle = useAnimatedStyle(() => {
    return {
      opacity: interpolate(progress.value, [0, 0.5], [1, 0], Extrapolation.CLAMP),
      pointerEvents: progress.value > 0.5 ? 'none' : 'auto',
    };
  });

  const bubbleIconOpacityStyle = useAnimatedStyle(() => {
    return {
      opacity: interpolate(progress.value, [0.5, 1], [0, 1], Extrapolation.CLAMP),
    };
  });

  return (
    <GestureDetector gesture={composedGesture}>
      <Animated.View style={[
        styles.container, 
        { backgroundColor: colors.surfaceElevated },
        containerStyle
      ]}>
        
        {/* Expanded Content */}
        <Animated.View style={[styles.contentContainer, contentOpacityStyle]}>
          {/* Subtle Pull Indicator */}
          <View style={styles.pullIndicatorContainer}>
            <View style={[styles.pullIndicator, { backgroundColor: colors.border }]} />
          </View>

          <View style={styles.summaryRow}>
            <Text style={[styles.summaryText, { color: colors.textSecondary }]}>Sub-total</Text>
            <Text style={[styles.summaryValue, { color: colors.text }]}>{formatCurrency(totalAmount)}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={[styles.summaryText, { color: colors.textSecondary }]}>VAT (%)</Text>
            <Text style={[styles.summaryValue, { color: colors.text }]}>{formatCurrency(vat)}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={[styles.summaryText, { color: colors.textSecondary }]}>Shipping fee</Text>
            <Text style={[styles.summaryValue, { color: colors.text }]}>{formatCurrency(shippingFee)}</Text>
          </View>

          <View style={[styles.divider, { backgroundColor: colors.border }]} />

          <View style={styles.summaryRow}>
            <Text style={[styles.summaryText, { color: colors.text }]}>Total</Text>
            <Text style={[styles.totalValue, { color: colors.text }]}>{formatCurrency(grandTotal)}</Text>
          </View>

          <Animated.View style={contentOpacityStyle}>
            <GestureDetector gesture={Gesture.Tap().onEnd(() => runOnJS(handleCheckout)())}>
              <Animated.View style={[styles.checkoutButton, { backgroundColor: '#181a1aff' }]}>
                <Text style={styles.checkoutButtonText}>Go To Checkout</Text>
              </Animated.View>
            </GestureDetector>
          </Animated.View>
        </Animated.View>

        {/* Minimized Bubble Content */}
        <Animated.View style={[styles.bubbleContainer, bubbleIconOpacityStyle]}>
          <Feather name="shopping-bag" size={24} color={colors.text} />
        </Animated.View>

      </Animated.View>
    </GestureDetector>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -4 },
  },
  contentContainer: {
    paddingHorizontal: 24,
    paddingTop: 8,
    paddingBottom: PADDING_BOTTOM,
    width: MAX_WIDTH,
    height: MAX_HEIGHT,
    position: 'absolute',
    top: 0,
    left: 0,
  },
  pullIndicatorContainer: {
    width: '100%',
    alignItems: 'center',
    marginBottom: 16,
  },
  pullIndicator: {
    width: 40,
    height: 4,
    borderRadius: 2,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  summaryText: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
  },
  summaryValue: {
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
  },
  divider: {
    height: 1,
    marginVertical: 12,
  },
  totalValue: {
    fontSize: 16,
    fontFamily: 'Inter_700Bold',
  },
  checkoutButton: {
    width: "100%",
    borderRadius: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 12,
    paddingVertical: 18,
  },
  checkoutButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontFamily: "Inter_500Medium",
  },
  bubbleContainer: {
    position: 'absolute',
    width: MIN_WIDTH,
    height: MIN_HEIGHT,
    justifyContent: 'center',
    alignItems: 'center',
    top: 0,
    left: 0,
  }
});

export default CheckoutSummary;
