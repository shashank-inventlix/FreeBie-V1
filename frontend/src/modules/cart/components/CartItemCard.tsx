import React, { memo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { Trash2, Plus, Minus } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import useTheme from '../../../hooks/useTheme';
import { ICartItem } from '../../../types/product.types';
import { formatCurrency } from '../../../utils/formatters';

interface CartItemCardProps {
  item: ICartItem;
  onIncrement: (productId: string) => void;
  onDecrement: (productId: string) => void;
  onRemove: (productId: string) => void;
}

const CartItemCard: React.FC<CartItemCardProps> = ({
  item,
  onIncrement,
  onDecrement,
  onRemove,
}) => {
  const { colors } = useTheme();
  const router = useRouter();

  return (
    <TouchableOpacity 
      activeOpacity={0.8} 
      onPress={() => router.push(`/product/${item.productId}`)}
      style={[styles.cardContainer, { backgroundColor: colors.surfaceElevated, borderColor: colors.border }]}
    >
      <View style={styles.imageContainer}>
        <Image 
          source={{ uri: item.thumbnail }} 
          style={styles.image} 
          resizeMode="cover" 
        />
      </View>

      <View style={styles.detailsContainer}>
        <View style={styles.topRow}>
          <Text style={[styles.titleText, { color: colors.text }]} numberOfLines={1}>
            {item.name}
          </Text>
          <TouchableOpacity onPress={() => onRemove(item.id || item.productId)} style={styles.deleteButton}>
            <Trash2 size={16} color={colors.error} />
          </TouchableOpacity>
        </View>
        
        <Text style={[styles.sizeText, { color: colors.textSecondary }]}>
          Size {item.size || 'M'}
        </Text>
        
        <View style={styles.bottomRow}>
          <Text style={[styles.priceText, { color: colors.text }]}>
            {formatCurrency(item.price)}
          </Text>
          
          <View style={[styles.quantityContainer, { borderColor: colors.border }]}>
            <TouchableOpacity 
              onPress={() => onDecrement(item.id || item.productId)}
              style={styles.quantityButton}
            >
              <Minus size={14} color={colors.textSecondary} />
            </TouchableOpacity>
            
            <Text style={[styles.quantityText, { color: colors.text }]}>
              {item.quantity}
            </Text>
            
            <TouchableOpacity 
              onPress={() => onIncrement(item.id || item.productId)}
              style={styles.quantityButton}
            >
              <Plus size={14} color={colors.text} />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    flexDirection: 'row',
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    marginBottom: 16,
  },
  imageContainer: {
    width: 80,
    height: 80,
    borderRadius: 8,
    backgroundColor: '#F5F5F5',
    overflow: 'hidden',
    marginRight: 16,
  },
  image: {
    width: '100%',
    height: '100%',
  },
  detailsContainer: {
    flex: 1,
    justifyContent: 'space-between',
  },
  topRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  titleText: {
    flex: 1,
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
    marginRight: 8,
  },
  deleteButton: {
    padding: 4,
  },
  sizeText: {
    fontSize: 12,
    fontFamily: 'Inter_400Regular',
    marginTop: 2,
    marginBottom: 8,
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  priceText: {
    fontSize: 15,
    fontFamily: 'Inter_700Bold',
  },
  quantityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 8,
    height: 32,
  },
  quantityButton: {
    width: 28,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quantityText: {
    width: 20,
    textAlign: 'center',
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
  }
});

export default memo(CartItemCard);
