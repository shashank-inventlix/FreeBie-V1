import React from 'react';
import { View, StyleSheet, Text } from 'react-native';
import { useLocalSearchParams, useRouter, Stack } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { useProductDetails } from '../../src/hooks/useProductDetails';
import { ProductDetailsView } from '../../src/modules/product/components/ProductDetailsView';
import { ProductDetailsSkeleton } from '../../src/modules/product/components/ProductDetailsSkeleton';
import useTheme from '../../src/hooks/useTheme';
import { Ionicons } from '@expo/vector-icons';
import { Header } from '../../src/components/shared/Header';

export default function ProductDetailsScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();

  // If no ID is provided, go back
  if (!id) {
    if (router.canGoBack()) router.back();
    else router.replace('/');
    return null;
  }

  // Fetch product details
  const { data: product, isLoading, isError, refetch } = useProductDetails(id);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Stack.Screen options={{ headerShown: false }} />
      
      {/* Custom Header */}
      <Header title="Details" showBell={true} />

      {isLoading || !product ? (
        <ProductDetailsSkeleton />
      ) : isError ? (
        <View style={styles.errorContainer}>
          <Ionicons name="alert-circle-outline" size={48} color={colors.textSecondary} />
        </View>
      ) : (
        <ProductDetailsView product={product} onRefetch={refetch} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  }
});
