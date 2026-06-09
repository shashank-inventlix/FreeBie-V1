import React, { useRef, useEffect } from 'react';
import { TouchableOpacity, Animated, StyleSheet } from 'react-native';
import { Heart } from 'lucide-react-native';
import { useFavoritesStore } from '../../../store/useFavoritesStore';
import useTheme from '../../../hooks/useTheme';
import { IProductAPI } from '../../../types/product.types';

interface FavoriteButtonProps {
  product: IProductAPI;
  size?: number;
}

export const FavoriteButton: React.FC<FavoriteButtonProps> = ({ product, size = 20 }) => {
  const { colors } = useTheme();
  
  const isFavorite = useFavoritesStore((state) => state.isInWishlist(product.productId));
  const toggleWishlist = useFavoritesStore((state) => state.toggleWishlist);
  const scaleValue = useRef(new Animated.Value(1)).current;

  // Animate slightly when favorite state changes from outside
  useEffect(() => {
    if (isFavorite) {
      Animated.sequence([
        Animated.timing(scaleValue, {
          toValue: 1.2,
          duration: 150,
          useNativeDriver: true,
        }),
        Animated.spring(scaleValue, {
          toValue: 1,
          friction: 4,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [isFavorite]);

  const handlePress = () => {
    // Optimistic bounce animation
    Animated.sequence([
      Animated.timing(scaleValue, {
        toValue: 0.8,
        duration: 100,
        useNativeDriver: true,
      }),
      Animated.spring(scaleValue, {
        toValue: 1,
        friction: 3,
        useNativeDriver: true,
      }),
    ]).start();

    toggleWishlist({
      productId: product.productId,
      name: product.title,
      price: product.finalPrice,
      thumbnail: product.thumbnail,
      addedAt: new Date().toISOString(),
    });
  };

  return (
    <TouchableOpacity
      activeOpacity={0.8}
      onPress={handlePress}
      style={styles.container}
    >
      <Animated.View style={{ transform: [{ scale: scaleValue }] }}>
        <Heart
          size={size}
          color={colors.text}
          fill={isFavorite ? colors.text : 'transparent'}
        />
      </Animated.View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default FavoriteButton;
