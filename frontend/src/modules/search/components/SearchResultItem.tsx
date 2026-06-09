import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import { Image } from 'expo-image';
import { ArrowUpRight } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { IProductAPI } from '../../../types/product.types';
import useTheme from '../../../hooks/useTheme';
import { formatCurrency } from '../../../utils/formatters';

interface SearchResultItemProps {
  product: IProductAPI;
}

export const SearchResultItem: React.FC<SearchResultItemProps> = ({ product }) => {
  const { colors } = useTheme();
  const router = useRouter();

  const handlePress = () => {
    router.push(`/product/${product.slug}`);
  };

  return (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={handlePress}
      style={[styles.container, { borderBottomColor: colors.border }]}
    >
      <Image
        source={{ uri: product.thumbnail }}
        style={styles.thumbnail}
        contentFit="cover"
      />
      
      <View style={styles.details}>
        <Text numberOfLines={1} style={[styles.title, { color: colors.text }]}>
          {product.title}
        </Text>
        <Text style={[styles.price, { color: colors.textSecondary }]}>
          {formatCurrency(product.finalPrice)}
          {product.price && product.price > product.finalPrice && (
            <Text style={styles.discountText}>
              {'  '}-{Math.round(((product.price - product.finalPrice) / product.price) * 100)}%
            </Text>
          )}
        </Text>
      </View>

      <ArrowUpRight size={20} color={colors.text} />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    marginHorizontal: 24,
    borderBottomWidth: 1,
  },
  thumbnail: {
    width: 56,
    height: 56,
    borderRadius: 8,
    backgroundColor: '#F5F5F5',
  },
  details: {
    flex: 1,
    marginLeft: 16,
    justifyContent: 'center',
  },
  title: {
    fontSize: 14,
    fontFamily: 'Inter_600SemiBold',
    marginBottom: 4,
  },
  price: {
    fontSize: 12,
    fontFamily: 'Inter_500Medium',
  },
  discountText: {
    color: '#FF3B30',
    fontSize: 12,
    fontFamily: 'Inter_600SemiBold',
  },
});

export default SearchResultItem;
