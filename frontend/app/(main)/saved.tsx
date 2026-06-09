import React, { useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Dimensions, ActivityIndicator } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { ArrowLeft, Bell, Heart } from 'lucide-react-native';
import { useRouter } from 'expo-router';

import ScreenWrapper from '../../src/components/layouts/ScreenWrapper';
import useTheme from '../../src/hooks/useTheme';
import { useFavoritesStore } from '../../src/store/useFavoritesStore';
import ProductCard from '../../src/modules/home/components/ProductCard';
import ProductSkeleton from '../../src/modules/home/components/ProductSkeleton';
import EmptyState from '../../src/components/ui/EmptyState';
import Header from '../../src/components/shared/Header';
import { IProductAPI } from '../../src/types/product.types';
import { useAuthStore } from '../../src/store/useAuthStore';

const TypedFlashList = FlashList as any;

export default function SavedItemsScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  
  const { items, fetchWishlist, isLoading } = useFavoritesStore();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  useEffect(() => {
    if (isAuthenticated) {
      fetchWishlist();
    }
  }, [isAuthenticated, fetchWishlist]);

  const renderEmpty = () => {
    return (
      <View style={{ marginTop: 100 }}>
        <EmptyState
          icon={<Heart size={80} color="#C4C4C4" />}
          title="No Saved Items!"
          description={"You don't have any saved items.\nGo to home and add some."}
        />
      </View>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header title="Saved Items" showBell={true} />
      <View style={[styles.headerSeparator, { backgroundColor: colors.border }]} />
      <View style={styles.screenContainer}>
        
        <TypedFlashList
          data={isLoading ? Array(6).fill({}) : items}
          keyExtractor={(item: any, index: number) => item.productId ? `${item.productId}-${index}` : `skeleton-${index}`}
          renderItem={({ item }: any) => {
            if (isLoading) {
              return <ProductSkeleton />;
            }
            const mappedProduct = {
              productId: item.productId,
              title: item.name,
              finalPrice: item.price,
              thumbnail: item.thumbnail,
              discountPercentage: 0,
              slug: item.productId,
              rating: item.rating || 0,
              totalReviews: item.totalReviews || 0,
            } as IProductAPI;
            
            return <ProductCard product={mappedProduct} />;
          }}
          numColumns={2}
          estimatedItemSize={280}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={renderEmpty}
          showsVerticalScrollIndicator={false}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  screenContainer: {
    flex: 1,
    width: '90%',
    alignSelf: 'center',
    marginTop: 16,
  },
  headerSeparator: {
    height: 1,
    width: '90%',
    alignSelf: 'center',
    marginBottom: 8,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 16,
    marginBottom: 8,
  },
  title: {
    fontSize: 20,
    fontFamily: 'Inter_600SemiBold',
  },
  iconButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContent: {
    paddingBottom: 40,
  },
  loaderContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 100,
  },
});
