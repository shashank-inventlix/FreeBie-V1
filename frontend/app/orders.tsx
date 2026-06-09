import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { FlashList } from '@shopify/flash-list';
import { Image } from 'expo-image';
import { PackageX } from 'lucide-react-native';
import Header from '../src/components/shared/Header';
import { router } from 'expo-router';
import useTheme from '../src/hooks/useTheme';
import orderService, { IOrder } from '../src/api/services/order.service';
import EmptyState from '../src/components/ui/EmptyState';

const TypedFlashList = FlashList as any;

export default function OrdersScreen() {
  const { colors } = useTheme();
  const [activeTab, setActiveTab] = useState<'Ongoing' | 'Completed'>('Ongoing');
  const [orders, setOrders] = useState<IOrder[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setIsLoading(true);
      const res = await orderService.getOrders();
      if (res.success) {
        setOrders(res.data);
      }
    } catch (err) {
      console.log('Failed to fetch orders', err);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredOrders = orders.filter(o => o.type === activeTab);

  const renderTab = (title: 'Ongoing' | 'Completed') => {
    const isActive = activeTab === title;
    return (
      <TouchableOpacity 
        style={[styles.tab, isActive ? styles.activeTab : null]} 
        onPress={() => setActiveTab(title)}
        activeOpacity={0.8}
      >
        <Text style={[styles.tabText, isActive ? styles.activeTabText : null]}>
          {title}
        </Text>
      </TouchableOpacity>
    );
  };

  const handleReview = () => {
    Alert.alert('Add Review', 'Review functionality coming soon!');
  };

  const renderOrder = ({ item }: { item: IOrder }) => (
    <View style={[styles.card, { borderColor: colors.border, backgroundColor: colors.background }]}>
      <Image source={{ uri: item.thumbnail }} style={styles.thumbnail} contentFit="cover" />
      <View style={styles.cardContent}>
        <View style={styles.cardHeader}>
          <Text style={styles.title} numberOfLines={1}>{item.name}</Text>
          <View style={styles.statusBadge}>
            <Text style={styles.statusText}>{item.status}</Text>
          </View>
        </View>
        <Text style={styles.sizeText}>Size {item.size}</Text>
        <View style={styles.cardFooter}>
          <Text style={styles.priceText}>₹ {item.price.toLocaleString()}</Text>
          <TouchableOpacity 
            style={[styles.trackButton, item.type === 'Completed' && { backgroundColor: colors.text }]}
            onPress={() => item.type === 'Ongoing' ? router.push(`/track-order?orderId=${item._id || item.orderNumber}`) : handleReview()}
          >
            <Text style={[styles.trackButtonText, item.type === 'Completed' && { color: colors.background }]}>
              {item.type === 'Ongoing' ? 'Track Order' : 'Add Review'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header title="My Orders" showBell={true} />
      
      <View style={styles.tabContainer}>
        <View style={styles.tabWrapper}>
          {renderTab('Ongoing')}
          {renderTab('Completed')}
        </View>
      </View>

      <View style={styles.listContainer}>
        {isLoading ? (
          <ActivityIndicator size="large" color={colors.primary} style={{ marginTop: 50 }} />
        ) : (
          <TypedFlashList
            data={filteredOrders}
            renderItem={renderOrder}
            keyExtractor={(item: any) => item._id || item.orderNumber}
            estimatedItemSize={120}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={styles.listContent}
            ListEmptyComponent={
              <View style={{ marginTop: 100 }}>
                <EmptyState
                  icon={<PackageX size={80} color="#C4C4C4" />}
                  title="No Orders Yet"
                  description="You don't have any orders in this category."
                />
              </View>
            }
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  tabContainer: {
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  tabWrapper: {
    flexDirection: 'row',
    backgroundColor: '#F3F3F3',
    borderRadius: 12,
    padding: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 8,
  },
  activeTab: {
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  tabText: {
    fontFamily: 'Inter_500Medium',
    fontSize: 14,
    color: '#888888',
  },
  activeTabText: {
    color: '#000000',
    fontFamily: 'Inter_600SemiBold',
  },
  listContainer: {
    flex: 1,
    paddingHorizontal: 20,
  },
  listContent: {
    paddingBottom: 40,
    paddingTop: 8,
  },
  card: {
    flexDirection: 'row',
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
  },
  thumbnail: {
    width: 80,
    height: 100,
    borderRadius: 8,
    backgroundColor: '#F5F5F5',
  },
  cardContent: {
    flex: 1,
    marginLeft: 16,
    justifyContent: 'space-between',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontFamily: 'Inter_700Bold',
    fontSize: 15,
    flex: 1,
    marginRight: 8,
    color: '#000',
  },
  statusBadge: {
    backgroundColor: '#EBEBEB',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  statusText: {
    fontFamily: 'Inter_500Medium',
    fontSize: 10,
    color: '#333333',
  },
  sizeText: {
    fontFamily: 'Inter_400Regular',
    fontSize: 13,
    color: '#888888',
    marginTop: 4,
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginTop: 8,
  },
  priceText: {
    fontFamily: 'Inter_700Bold',
    fontSize: 16,
    color: '#000',
  },
  trackButton: {
    backgroundColor: '#111111',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  trackButtonText: {
    color: '#FFFFFF',
    fontFamily: 'Inter_600SemiBold',
    fontSize: 12,
  },
});
