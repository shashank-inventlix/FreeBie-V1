import React, { useState } from 'react';
import { View, Text, FlatList, TouchableOpacity, Alert, StyleSheet, Modal, Pressable } from 'react-native';
import { ShoppingCart } from 'lucide-react-native';
import ScreenWrapper from '../../src/components/layouts/ScreenWrapper';
import useTheme from '../../src/hooks/useTheme';
import { useCartStore } from '../../src/store/useCartStore';
import EmptyState from '../../src/components/ui/EmptyState';
import CartItemCard from '../../src/modules/cart/components/CartItemCard';
import { Header } from '../../src/components/shared/Header';
import { formatCurrency } from '../../src/utils/formatters';
import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import CheckoutSummary from '../../src/modules/cart/components/CheckoutSummary';
import orderService from '../../src/api/services/order.service';

export default function CartScreen() {
  const { colors } = useTheme();
  const cartItems = useCartStore((state) => state.items);
  const clearCart = useCartStore((state) => state.clearCart);
  const incrementQuantity = useCartStore((state) => state.incrementQuantity);
  const decrementQuantity = useCartStore((state) => state.decrementQuantity);
  const removeFromCart = useCartStore((state) => state.removeFromCart);
  const totalAmount = useCartStore((state) => state.getTotalAmount());
  
  const [itemToDelete, setItemToDelete] = useState<string | null>(null);
  const [isCheckingOut, setIsCheckingOut] = useState(false);

  const confirmRemoveFromCart = (id: string) => {
    setItemToDelete(id);
  };

  const handleConfirmDelete = () => {
    if (itemToDelete) {
      removeFromCart(itemToDelete);
      setItemToDelete(null);
    }
  };

  const handleCheckout = async () => {
    try {
      setIsCheckingOut(true);
      await orderService.createOrders(cartItems);
      clearCart();
      Alert.alert(
        'Order Placed!',
        'Your order has been placed successfully and your items are being packed.',
        [
          { text: 'View Orders', onPress: () => router.push('/orders') },
          { text: 'Continue Shopping', style: 'cancel' }
        ]
      );
    } catch (error) {
      console.error('Checkout failed:', error);
      Alert.alert('Checkout Failed', 'Unable to process your order at this time.');
    } finally {
      setIsCheckingOut(false);
    }
  };

  if (cartItems.length === 0) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Header title="My Cart" showBell={true} />
        <View style={[styles.headerSeparator, { backgroundColor: colors.border }]} />
        <ScreenWrapper scrollable={false}>
          <EmptyState
            title="Your Cart Is Empty!"
            description={"When you add products, they'll\nappear here."}
            icon={<ShoppingCart size={64} color={colors.textTertiary} />}
          />
        </ScreenWrapper>
      </View>
    );
  }

  const shippingFee = 80;
  const vat = 0;
  const grandTotal = totalAmount + shippingFee + vat;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Header title="My Cart" showBell={true} />
      <View style={[styles.headerSeparator, { backgroundColor: colors.border }]} />
      
      <FlatList
        data={cartItems}
        keyExtractor={(item) => item.id || item.productId}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <CartItemCard 
            item={item} 
            onIncrement={incrementQuantity}
            onDecrement={decrementQuantity}
            onRemove={confirmRemoveFromCart}
          />
        )}
      />

      <CheckoutSummary 
        totalAmount={totalAmount}
        vat={vat}
        shippingFee={shippingFee}
        grandTotal={grandTotal}
        onCheckout={handleCheckout}
        // If CheckoutSummary accepts a loading prop you can pass it here, 
        // otherwise just keep it standard. (Assuming it doesn't break if not passed)
      />


      {/* Delete Confirmation Modal */}
      <Modal
        visible={!!itemToDelete}
        transparent
        animationType="fade"
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, { backgroundColor: colors.surfaceElevated }]}>
            <View style={styles.warningIconContainer}>
              <Feather name="trash-2" size={32} color="#EF4444" />
            </View>
            <Text style={[styles.modalTitle, { color: colors.text }]}>Remove Item?</Text>
            <Text style={[styles.modalMessage, { color: colors.textSecondary }]}>
              Are you sure you want to remove this item from your cart?
            </Text>
            <View style={styles.modalButtonRow}>
              <Pressable 
                style={[styles.modalCancelButton, { backgroundColor: colors.border }]}
                onPress={() => setItemToDelete(null)}
              >
                <Text style={[styles.modalCancelButtonText, { color: colors.text }]}>Cancel</Text>
              </Pressable>
              <Pressable 
                style={styles.modalConfirmButton}
                onPress={handleConfirmDelete}
              >
                <Text style={styles.modalConfirmButtonText}>Remove</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  headerSeparator: {
    height: 1,
    width: '90%',
    alignSelf: 'center',
    marginBottom: 8,
  },
  listContent: {
    padding: 16,
    paddingBottom: 280, // Add padding so bottom items aren't obscured by expanded summary
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalContent: {
    width: '100%',
    borderRadius: 15,
    padding: 32,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 10,
  },
  warningIconContainer: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: '#FEE2E2',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalTitle: {
    fontSize: 22,
    fontFamily: 'Inter_700Bold',
    marginTop: 16,
    marginBottom: 8,
  },
  modalMessage: {
    fontSize: 14,
    fontFamily: 'Inter_400Regular',
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 22,
  },
  modalButtonRow: {
    flexDirection: 'row',
    gap: 12,
    width: '100%',
  },
  modalCancelButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  modalConfirmButton: {
    flex: 1,
    backgroundColor: '#EF4444',
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  modalCancelButtonText: {
    fontSize: 16,
    fontFamily: 'Inter_500Medium',
  },
  modalConfirmButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontFamily: 'Inter_500Medium',
  }
});
