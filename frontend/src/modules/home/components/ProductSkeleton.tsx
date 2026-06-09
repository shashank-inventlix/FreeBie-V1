import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated, Dimensions } from 'react-native';
import useTheme from '../../../hooks/useTheme';

const { width } = Dimensions.get('window');
const SCREEN_WIDTH = width * 0.9;
const CARD_GAP = 12;
const CARD_WIDTH = (SCREEN_WIDTH - CARD_GAP) / 2;

export const ProductSkeleton: React.FC = () => {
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
    <View style={[styles.container, { backgroundColor: colors.surfaceElevated, marginHorizontal: CARD_GAP / 2, marginBottom: CARD_GAP }]}>
      <Animated.View 
        style={[
          styles.imageSkeleton, 
          { backgroundColor: colors.skeleton, opacity }
        ]} 
      />
      <View style={styles.detailsContainer}>
        <Animated.View 
          style={[styles.brandSkeleton, { backgroundColor: colors.skeleton, opacity }]} 
        />
        <Animated.View 
          style={[styles.titleSkeleton, { backgroundColor: colors.skeleton, opacity }]} 
        />
        <Animated.View 
          style={[styles.titleSkeleton, { width: '60%', backgroundColor: colors.skeleton, opacity }]} 
        />
        <Animated.View 
          style={[styles.priceSkeleton, { backgroundColor: colors.skeleton, opacity }]} 
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: CARD_WIDTH,
    borderRadius: 16,
    overflow: 'hidden',
  },
  imageSkeleton: {
    width: '100%',
    aspectRatio: 3 / 4,
  },
  detailsContainer: {
    padding: 12,
  },
  brandSkeleton: {
    height: 10,
    width: '40%',
    borderRadius: 4,
    marginBottom: 8,
  },
  titleSkeleton: {
    height: 12,
    width: '90%',
    borderRadius: 4,
    marginBottom: 6,
  },
  priceSkeleton: {
    height: 16,
    width: '50%',
    borderRadius: 4,
    marginTop: 4,
  },
});

export default ProductSkeleton;
