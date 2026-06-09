import React, { memo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Dimensions, Alert } from 'react-native';
import { Image } from 'expo-image';
import { useRouter } from 'expo-router';
import { Star } from 'lucide-react-native';
import { IProductAPI } from '../../../types/product.types';
import useTheme from '../../../hooks/useTheme';
import FavoriteButton from './FavoriteButton';
import { formatCurrency } from '../../../utils/formatters';


const { width } = Dimensions.get('window');
const SCREEN_WIDTH = width * 0.9; // 90% of screen
const CARD_GAP = 12;
const CARD_WIDTH = (SCREEN_WIDTH - CARD_GAP) / 2;

interface ProductCardProps {
  product: IProductAPI;
}

const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { colors } = useTheme();
  const router = useRouter();

  const handlePress = () => {
    // Navigate to the product details screen
    // We use slug for SEO, but productId can also be used if the route expects an id
    router.push(`/product/${product.slug || product.productId}`);
  };

  const hasDiscount = product.discountPercentage > 0;

  return (
    <TouchableOpacity
      activeOpacity={0.9}
      onPress={handlePress}
      style={[
        styles.container,
        { backgroundColor: 'transparent', marginHorizontal: CARD_GAP / 2, marginBottom: CARD_GAP }
      ]}
    >
      {/* Image Container */}
      <View style={styles.imageContainer}>
        <Image
          source={{ uri: product.thumbnail }}
          style={styles.image}
          contentFit="cover"
          transition={200}
        />
        
        {/* Favorite Button Positioned Absolute */}
        <View style={styles.favoriteContainer}>
          <FavoriteButton product={product} />
        </View>

        {/* Rating Display Positioned Absolute */}
        <View style={styles.ratingContainer}>
          <Star size={12} color="#FFC107" fill="#FFC107" />
          <Text style={styles.ratingText}>{product.rating ? product.rating.toFixed(1) : '0.0'}</Text>
        </View>
      </View>

      {/* Product Details */}
      <View style={styles.detailsContainer}>
        <Text
          numberOfLines={1}
          style={[styles.titleText, { color: colors.text }]}
        >
          {product.title}
        </Text>
        
        <View style={styles.priceContainer}>
          <Text style={[styles.finalPrice, { color: colors.textSecondary }]}>
            {formatCurrency(product.finalPrice)}
          </Text>
          
          {hasDiscount && (
            <Text style={[styles.discountText, { color: colors.error }]}>
              -{product.discountPercentage}%
            </Text>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    width: CARD_WIDTH,
    overflow: 'hidden',
  },
  imageContainer: {
    width: '100%',
    aspectRatio: 3 / 4,
    backgroundColor: '#F5F5F5',
    borderRadius: 16,
    position: 'relative',
    overflow: 'hidden',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  favoriteContainer: {
    position: 'absolute',
    top: 8,
    right: 8,
    zIndex: 10,
  },
  ratingContainer: {
    position: 'absolute',
    bottom: 8,
    left: 8,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    paddingHorizontal: 6,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
    zIndex: 10,
  },
  ratingText: {
    fontSize: 10,
    fontFamily: 'Inter_700Bold',
    color: '#111111',
  },
  detailsContainer: {
    paddingTop: 12,
    paddingBottom: 4,
    paddingHorizontal: 4,
  },
  titleText: {
    fontSize: 14,
    fontFamily: 'Inter_700Bold',
    marginBottom: 4,
  },
  priceContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  finalPrice: {
    fontSize: 12,
    fontFamily: 'Inter_500Medium',
  },
  discountText: {
    fontSize: 10,
    fontFamily: 'Inter_700Bold',
  },
});

export default memo(ProductCard);
