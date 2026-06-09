import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated, Dimensions } from 'react-native';
import useTheme from '../../../hooks/useTheme';

const { width, height } = Dimensions.get('window');

export const ProductDetailsSkeleton: React.FC = () => {
  const { colors } = useTheme();
  const animatedValue = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(animatedValue, {
          toValue: 1,
          duration: 1000,
          useNativeDriver: true,
        }),
        Animated.timing(animatedValue, {
          toValue: 0,
          duration: 1000,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  const opacity = animatedValue.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 0.7],
  });

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Animated.View style={[styles.imageSkeleton, { backgroundColor: colors.skeleton, opacity }]} />
      
      <View style={styles.contentContainer}>
        <View style={styles.headerRow}>
          <Animated.View style={[styles.titleSkeleton, { backgroundColor: colors.skeleton, opacity }]} />
          <Animated.View style={[styles.iconSkeleton, { backgroundColor: colors.skeleton, opacity }]} />
        </View>
        <Animated.View style={[styles.subtitleSkeleton, { backgroundColor: colors.skeleton, opacity }]} />
        
        <View style={styles.priceRow}>
          <Animated.View style={[styles.priceSkeleton, { backgroundColor: colors.skeleton, opacity }]} />
        </View>

        <Animated.View style={[styles.sectionTitleSkeleton, { backgroundColor: colors.skeleton, opacity, marginTop: 24 }]} />
        <View style={styles.optionsRow}>
          {[1, 2, 3, 4].map((i) => (
            <Animated.View key={i} style={[styles.optionSkeleton, { backgroundColor: colors.skeleton, opacity }]} />
          ))}
        </View>

        <Animated.View style={[styles.sectionTitleSkeleton, { backgroundColor: colors.skeleton, opacity, marginTop: 24 }]} />
        <View style={styles.optionsRow}>
          {[1, 2, 3, 4].map((i) => (
            <Animated.View key={i} style={[styles.colorSkeleton, { backgroundColor: colors.skeleton, opacity }]} />
          ))}
        </View>

        <Animated.View style={[styles.sectionTitleSkeleton, { backgroundColor: colors.skeleton, opacity, marginTop: 24 }]} />
        <Animated.View style={[styles.descriptionSkeleton, { backgroundColor: colors.skeleton, opacity }]} />
        <Animated.View style={[styles.descriptionSkeleton, { width: '80%', backgroundColor: colors.skeleton, opacity }]} />
        <Animated.View style={[styles.descriptionSkeleton, { width: '60%', backgroundColor: colors.skeleton, opacity }]} />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  imageSkeleton: {
    width: '100%',
    height: height * 0.55,
  },
  contentContainer: {
    padding: 20,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  titleSkeleton: {
    height: 28,
    width: '60%',
    borderRadius: 8,
  },
  iconSkeleton: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  subtitleSkeleton: {
    height: 16,
    width: '40%',
    borderRadius: 8,
    marginBottom: 16,
  },
  priceRow: {
    marginTop: 8,
  },
  priceSkeleton: {
    height: 24,
    width: '30%',
    borderRadius: 8,
  },
  sectionTitleSkeleton: {
    height: 20,
    width: '30%',
    borderRadius: 8,
    marginBottom: 16,
  },
  optionsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  optionSkeleton: {
    width: 60,
    height: 40,
    borderRadius: 8,
  },
  colorSkeleton: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  descriptionSkeleton: {
    height: 14,
    width: '100%',
    borderRadius: 6,
    marginBottom: 8,
  }
});

export default ProductDetailsSkeleton;
