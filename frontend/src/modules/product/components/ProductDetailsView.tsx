import React, { useState, useRef } from 'react';
import { 
  View, 
  Text, 
  StyleSheet, 
  ScrollView, 
  Image,
  Pressable,
  FlatList, 
  Dimensions, 
  NativeSyntheticEvent,
  NativeScrollEvent
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import useTheme from '../../../hooks/useTheme';
import { IProductAPI } from '../../../types/product.types';
import { useFavoritesStore } from '../../../store/useFavoritesStore';
import { ProductReviews } from './ProductReviews';
import TryOnButton from '../../try-on/components/TryOnButton';
import { useCartStore } from '../../../store/useCartStore';
import { formatCurrency } from '../../../utils/formatters';
import SuccessModal from '../../../components/ui/SuccessModal';

const { width, height } = Dimensions.get('window');

// Mock data for sizes since backend model doesn't explicitly store an array of sizes
const MOCK_SIZES = ['S', 'M', 'L', 'XL', 'XXL'];

interface ProductDetailsViewProps {
  product: IProductAPI;
  onRefetch?: () => void;
}

export const ProductDetailsView: React.FC<ProductDetailsViewProps> = ({ product, onRefetch }) => {
  const { colors, isDark } = useTheme();
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState<string>('M');
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const addToCart = useCartStore((state) => state.addToCart);
  
  const { isInWishlist, toggleWishlist } = useFavoritesStore();
  const isWishlisted = isInWishlist(product.productId);

  // Use array of images if available, fallback to thumbnail, or placeholder
  const images = product.images?.length > 0 ? product.images : [product.thumbnail || 'https://via.placeholder.com/600x800'];

  const onScroll = (event: NativeSyntheticEvent<NativeScrollEvent>) => {
    const slideSize = event.nativeEvent.layoutMeasurement.width;
    const index = event.nativeEvent.contentOffset.x / slideSize;
    const roundIndex = Math.round(index);
    if (roundIndex !== activeImageIndex && roundIndex >= 0 && roundIndex < images.length) {
      setActiveImageIndex(roundIndex);
    }
  };

  const renderImageItem = ({ item }: { item: string }) => (
    <Image 
      source={{ uri: item }} 
      style={styles.carouselImage} 
      resizeMode="cover"
    />
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 100 }}>
        
        {/* Image Carousel */}
        <View style={styles.carouselContainer}>
          <FlatList
            data={images}
            keyExtractor={(_, index) => index.toString()}
            renderItem={renderImageItem}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onScroll={onScroll}
            scrollEventThrottle={16}
          />
          {images.length > 1 && (
            <View style={styles.paginationContainer}>
              {images.map((_, index) => (
                <View
                  key={index}
                  style={[
                    styles.paginationDot,
                    { 
                      backgroundColor: index === activeImageIndex ? colors.text : colors.textSecondary,
                      width: index === activeImageIndex ? 16 : 6
                    }
                  ]}
                />
              ))}
            </View>
          )}
          
          <Pressable 
            style={[styles.wishlistButton, { backgroundColor: colors.surfaceElevated }]}
            onPress={() => toggleWishlist({
              productId: product.productId,
              name: product.title,
              price: product.finalPrice,
              thumbnail: product.thumbnail,
              addedAt: new Date().toISOString()
            })}
          >
            <Ionicons 
              name={isWishlisted ? "heart" : "heart-outline"} 
              size={24} 
              color={colors.text} 
            />
          </Pressable>

          <View style={styles.tryOnIconContainer}>
            <TryOnButton
              productId={product.slug || product.productId}
              garmentUrl={product.images?.[0] || product.thumbnail}
              variant="icon_bw"
            />
          </View>
        </View>

        {/* Product Info Content */}
        <View style={styles.contentContainer}>
          {/* Header */}
          <Text style={[styles.brandText, { color: colors.textSecondary }]}>
            {product.collection || 'Brand'}
          </Text>
          <Text style={[styles.titleText, { color: colors.text }]}>{product.title}</Text>
          
          {/* Rating */}
          <View style={styles.ratingContainer}>
            <Ionicons name="star" size={16} color="#FFB020" />
            <Text style={[styles.ratingText, { color: colors.text }]}>{product.rating.toFixed(1)}/5</Text>
            <Text style={[styles.reviewsText, { color: colors.textSecondary }]}>
              ({product.totalReviews} reviews)
            </Text>
          </View>

          {/* Description Snippet */}
          <Text style={[styles.descriptionText, { color: colors.textSecondary }]} numberOfLines={3}>
            {product.description}
          </Text>

          {/* Size Selector */}
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Choose size</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.sizeContainer}>
            {MOCK_SIZES.map((size) => {
              const isSelected = selectedSize === size;
              return (
                <Pressable
                  key={size}
                  onPress={() => setSelectedSize(size)}
                  style={[
                    styles.sizeButton,
                    {
                      backgroundColor: isSelected ? colors.text : 'transparent',
                      borderColor: isSelected ? colors.text : colors.border,
                    }
                  ]}
                >
                  <Text style={[
                    styles.sizeText,
                    { color: isSelected ? colors.background : colors.text }
                  ]}>
                    {size}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>

          {/* Color Display (Since it's a single color in backend) */}
          <Text style={[styles.sectionTitle, { color: colors.text, marginTop: 24 }]}>Color</Text>
          <View style={styles.colorDisplayContainer}>
             <View style={[styles.colorCircle, { backgroundColor: product.color.toLowerCase() }]} />
             <Text style={[styles.colorNameText, { color: colors.textSecondary }]}>{product.color}</Text>
          </View>

          {/* Delivery & Returns */}
          <View style={[styles.infoCard, { backgroundColor: colors.surfaceElevated, borderColor: colors.border }]}>
            <View style={styles.infoRow}>
               <Ionicons name="cube-outline" size={24} color={colors.text} style={styles.infoIcon} />
               <View>
                 <Text style={[styles.infoTitle, { color: colors.text }]}>Free Delivery</Text>
                 <Text style={[styles.infoSub, { color: colors.textSecondary }]}>Enter your postal code for Delivery Availability</Text>
               </View>
            </View>
            <View style={[styles.infoDivider, { backgroundColor: colors.border }]} />
            <View style={styles.infoRow}>
               <Ionicons name="return-down-back-outline" size={24} color={colors.text} style={styles.infoIcon} />
               <View>
                 <Text style={[styles.infoTitle, { color: colors.text }]}>Return Delivery</Text>
                 <Text style={[styles.infoSub, { color: colors.textSecondary }]}>Free 30 Days Delivery Returns. Details</Text>
               </View>
            </View>
          </View>
        </View>

        {/* Product Reviews */}
        <ProductReviews product={product} onReviewAdded={onRefetch} />
      </ScrollView>

      {/* Fixed Bottom Bar */}
      <View style={[styles.bottomBar, { backgroundColor: colors.background, borderTopColor: colors.border }]}>
        <View style={styles.priceContainer}>
          <Text style={[styles.priceLabel, { color: colors.textSecondary }]}>Price</Text>
          <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 6 }}>
            <Text style={[styles.priceText, { color: colors.text }]}>{formatCurrency(product.finalPrice)}</Text>
          </View>
        </View>
        <Pressable 
          style={[styles.addToCartButton, { backgroundColor: colors.text }]}
          onPress={() => {
            addToCart({
              productId: product.productId,
              name: product.title,
              price: product.finalPrice,
              thumbnail: product.thumbnail || product.images?.[0],
              quantity: 1,
              maxQuantity: product.stock || 10,
              size: selectedSize,
            });
            setShowSuccessModal(true);
          }}
        >
          <Image source={require('../../../../assets/Bag.png')} style={{ width: 20, height: 20, tintColor: colors.background }} resizeMode="contain" />
          <Text style={[styles.addToCartText, { color: colors.background }]}>Add to Cart</Text>
        </Pressable>
      </View>

      {/* Success Modal */}
      <SuccessModal
        visible={showSuccessModal}
        onClose={() => setShowSuccessModal(false)}
        title="Congratulations!"
        message="Your item has been added to cart."
        buttonText="Thanks"
        showConfetti={true}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  carouselContainer: {
    height: height * 0.45,
    width: width - 32,
    marginHorizontal: 16,
    marginTop: 0,
    position: 'relative',
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#F5F5F5',
  },
  carouselImage: {
    width: width - 32,
    height: height * 0.45,
  },
  paginationContainer: {
    position: 'absolute',
    bottom: 20,
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
  },
  paginationDot: {
    height: 6,
    borderRadius: 3,
  },
  wishlistButton: {
    position: 'absolute',
    top: 16,
    right: 16,
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  tryOnIconContainer: {
    position: 'absolute',
    bottom: 16,
    right: 16,
    zIndex: 10,
  },
  contentContainer: {
    padding: 24,
    paddingTop: 20,
  },
  brandText: {
    fontSize: 14,
    fontFamily: 'Inter_500Medium',
    letterSpacing: 0.5,
    marginBottom: 4,
    display: 'none', // Hiding brand to match UI exactly
  },
  titleText: {
    fontSize: 24,
    fontFamily: 'Inter_700Bold',
    lineHeight: 32,
    marginBottom: 12,
  },
  ratingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginBottom: 16,
  },
  ratingText: {
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
    marginLeft: 2,
  },
  reviewsText: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
  },
  descriptionText: {
    fontSize: 15,
    fontFamily: 'Inter_400Regular',
    lineHeight: 24,
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontFamily: 'Inter_700Bold',
    marginBottom: 16,
  },
  sizeContainer: {
    flexDirection: 'row',
  },
  sizeButton: {
    width: 50,
    height: 50,
    borderRadius: 12,
    borderWidth: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  sizeText: {
    fontSize: 16,
    fontFamily: 'Inter_600SemiBold',
  },
  colorDisplayContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 24,
  },
  colorCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.1)',
  },
  colorNameText: {
    fontSize: 16,
    fontFamily: 'Inter_500Medium',
    textTransform: 'capitalize',
  },
  infoCard: {
    borderRadius: 16,
    borderWidth: 1,
    marginTop: 12,
    marginBottom: 24,
    paddingVertical: 8,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  infoIcon: {
    marginRight: 16,
  },
  infoTitle: {
    fontSize: 15,
    fontFamily: 'Inter_600SemiBold',
    marginBottom: 4,
  },
  infoSub: {
    fontSize: 13,
    fontFamily: 'Inter_400Regular',
    paddingRight: 20,
  },
  infoDivider: {
    height: 1,
    width: '100%',
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 32,
    borderTopWidth: 1,
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  priceContainer: {
    flex: 1,
  },
  priceLabel: {
    fontSize: 12,
    fontFamily: 'Inter_500Medium',
    marginBottom: 4,
  },
  priceText: {
    fontSize: 18,
    fontFamily: 'Inter_700Bold',
  },
  addToCartButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    height: 52,
    borderRadius: 12, // Rectangular with smooth edges
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 4,
  },
  addToCartText: {
    fontSize: 17,
    fontFamily: 'Inter_600Medium',
  }
});

export default ProductDetailsView;
