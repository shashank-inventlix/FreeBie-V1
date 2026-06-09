import React, { useState, useCallback, useEffect } from 'react';
import { View, Text, RefreshControl, StyleSheet, ActivityIndicator, TouchableOpacity, Dimensions, Image } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { Heart } from 'lucide-react-native';
import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';

import ScreenWrapper from '../../src/components/layouts/ScreenWrapper';
import useTheme from '../../src/hooks/useTheme';
import SearchBar from '../../src/modules/home/components/SearchBar';
import CategorySlider from '../../src/modules/home/components/CategorySlider';
import ProductCard from '../../src/modules/home/components/ProductCard';
import ProductSkeleton from '../../src/modules/home/components/ProductSkeleton';
import FilterModal from '../../src/modules/home/components/FilterModal';
import useProducts from '../../src/hooks/useProducts';
import EmptyState from '../../src/components/ui/EmptyState';
import { useFavoritesStore } from '../../src/store/useFavoritesStore';
import { useAuthStore } from '../../src/store/useAuthStore';

const TypedFlashList = FlashList as any;
const { width } = Dimensions.get('window');

export default function HomeScreen() {
  const { colors } = useTheme();
  const [category, setCategory] = useState('All');
  const [filterModalVisible, setFilterModalVisible] = useState(false);
  const fetchWishlist = useFavoritesStore((s) => s.fetchWishlist);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const router = useRouter();

  // Filter state from the modal
  const [sortBy, setSortBy] = useState<string | undefined>(undefined);
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc' | undefined>(undefined);
  const [minPrice, setMinPrice] = useState<number | undefined>(undefined);
  const [maxPrice, setMaxPrice] = useState<number | undefined>(undefined);

  useEffect(() => {
    if (isAuthenticated) {
      fetchWishlist();
    }
  }, [isAuthenticated, fetchWishlist]);

  const {
    products,
    isFetching,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    refetch,
    showSkeletons,
    error
  } = useProducts({ category, sortBy, order: sortOrder, minPrice, maxPrice, limit: 10 });

  const loadMore = useCallback(() => {
    if (!isFetchingNextPage && hasNextPage) {
      fetchNextPage();
    }
  }, [isFetchingNextPage, hasNextPage, fetchNextPage]);

  const handleRefresh = useCallback(() => {
    refetch();
  }, [refetch]);

  const handleApplyFilters = useCallback((filters: any) => {
    // Translate sort option into sortBy + order
    if (filters.sortBy === 'Price: Low - High') {
      setSortBy('finalPrice');
      setSortOrder('asc');
    } else if (filters.sortBy === 'Price: High - Low') {
      setSortBy('finalPrice');
      setSortOrder('desc');
    } else {
      // Relevance = default (trendingScore desc)
      setSortBy(undefined);
      setSortOrder(undefined);
    }

    // Price range (only set if not full range 0-100)
    if (filters.minPrice !== undefined && filters.minPrice > 0) {
      setMinPrice(filters.minPrice);
    } else {
      setMinPrice(undefined);
    }
    if (filters.maxPrice !== undefined && filters.maxPrice < 100) {
      setMaxPrice(filters.maxPrice);
    } else {
      setMaxPrice(undefined);
    }
  }, []);

  const renderHeader = () => (
    <View style={styles.header}>
      <View style={styles.headerTop}>
        <View>
          <Text style={[styles.title, { color: colors.text }]}>Discover</Text>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <TouchableOpacity
            activeOpacity={0.7}
            style={styles.iconButton}
            onPress={() => router.push('/saved')}
          >
            <Heart size={24} color={colors.text} />
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.7}
            style={styles.iconButton}
          >
            <Feather name="bell" size={24} color={colors.text} />
          </TouchableOpacity>
        </View>
      </View>

      <SearchBar onFilterPress={() => setFilterModalVisible(true)} />

      <View style={styles.categoriesWrapper}>
        <CategorySlider
          selectedCategory={category}
          onSelectCategory={setCategory}
        />
      </View>
    </View>
  );

  const renderFooter = () => {
    if (!isFetchingNextPage) return <View style={{ height: 24 }} />;
    return (
      <View style={styles.footerLoader}>
        <ActivityIndicator size="small" color={colors.primary} />
      </View>
    );
  };

  const renderEmpty = () => {
    if (showSkeletons) return null;

    if (error) {
      return (
        <EmptyState
          title="Oops! Something went wrong"
          description={error instanceof Error ? error.message : "Failed to load products"}
          actionTitle="Try Again"
          onActionPress={handleRefresh}
        />
      );
    }

    return (
      <EmptyState
        title="No products found"
        description={`We couldn't find any products matching your filters.`}
        actionTitle="Clear Filters"
        onActionPress={() => {
          setCategory('All');
          setSortBy(undefined);
          setSortOrder(undefined);
          setMinPrice(undefined);
          setMaxPrice(undefined);
        }}
      />
    );
  };

  return (
    <ScreenWrapper scrollable={false}>
      <View style={styles.screenContainer}>
        <TypedFlashList
          data={showSkeletons ? Array(6).fill({}) : products}
          keyExtractor={(item: any, index: number) => item.productId ? `${item.productId}-${index}` : `skeleton-${index}`}
          renderItem={({ item }: any) =>
            showSkeletons ? (
              <ProductSkeleton />
            ) : (
              <ProductCard product={item as any} />
            )
          }
          numColumns={2}
          estimatedItemSize={280}
          contentContainerStyle={styles.listContent}
          ListHeaderComponent={renderHeader()}
          ListFooterComponent={renderFooter}
          ListEmptyComponent={renderEmpty}
          onEndReached={loadMore}
          onEndReachedThreshold={0.4}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isFetching && !isFetchingNextPage && !showSkeletons}
              onRefresh={handleRefresh}
              tintColor={colors.primary}
              colors={[colors.primary]}
            />
          }
        />
      </View>

      <FilterModal
        visible={filterModalVisible}
        onClose={() => setFilterModalVisible(false)}
        onApply={handleApplyFilters}
      />
    </ScreenWrapper>
  );
}

const styles = StyleSheet.create({
  screenContainer: {
    flex: 1,
    width: '90%',
    alignSelf: 'center',
  },
  header: {
    paddingBottom: 8,
    paddingTop: 12,
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 12,
  },
  title: {
    fontSize: 32,
    fontFamily: 'Inter_600SemiBold',
  },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    justifyContent: 'center',
    alignItems: 'center',
  },
  categoriesWrapper: {
    marginTop: 12,
  },
  listContent: {
    paddingBottom: 100, // extra space so cards don't hide behind floating nav
  },
  footerLoader: {
    paddingVertical: 24,
    alignItems: 'center',
  },
});
