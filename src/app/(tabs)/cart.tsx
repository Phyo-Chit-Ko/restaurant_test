import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import {
  Alert,
  FlatList,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { CartItemRow } from '../../components/CartItemRow';
import { useCart } from '../../context/CartContext';
import { supabase, supabaseConfigError } from '../../../lib/supabase';

export default function CartScreen() {
  const { items, updateQuantity, clearCart, totalAmount } = useCart();
  const [customerName, setCustomerName] = useState('');
  const [tableNumber, setTableNumber] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const router = useRouter();

  async function handlePlaceOrder() {
    if (!customerName.trim() || !tableNumber.trim()) {
      Alert.alert('Missing Info', 'Please enter your name and table number.');
      return;
    }

    if (!supabase) {
      Alert.alert('Supabase Not Configured', supabaseConfigError);
      return;
    }

    setSubmitting(true);

    // 1. Insert order into 'orders' table
    const { data: orderData, error: orderError } = await supabase
      .from('orders')
      .insert({
        customer_name: customerName.trim(),
        table_number: tableNumber.trim(),
        total_amount: totalAmount,
        status: 'pending',
      })
      .select()
      .single();

    if (orderError || !orderData) {
      setSubmitting(false);
      Alert.alert('Order Failed', orderError?.message || 'Could not create order');
      return;
    }

    // 2. Insert line items into 'order_items' table
    const orderItemsPayload = items.map((item) => ({
      order_id: orderData.id,
      menu_item_id: item.menuItem.id,
      quantity: item.quantity,
      unit_price: item.menuItem.price,
    }));

    const { error: itemsError } = await supabase
      .from('order_items')
      .insert(orderItemsPayload);

    setSubmitting(false);

    if (itemsError) {
      Alert.alert('Error saving items', itemsError.message);
      return;
    }

    clearCart();
    setCustomerName('');
    setTableNumber('');
    Alert.alert('Order Placed!', 'Your order has been sent to the kitchen.', [
      { text: 'View Orders', onPress: () => router.push('/(tabs)/orders') },
    ]);
  }

  if (items.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <Text style={styles.emptyTitle}>Your cart is empty</Text>
        <Text style={styles.emptySubtitle}>Add delicious items from the Menu tab.</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <FlatList
        data={items}
        keyExtractor={(item) => item.menuItem.id}
        renderItem={({ item }) => (
          <CartItemRow item={item} onUpdateQuantity={updateQuantity} />
        )}
        contentContainerStyle={styles.list}
      />

      <View style={styles.checkoutBox}>
        <TextInput
          style={styles.input}
          placeholder="Your Name (e.g., Alex)"
          value={customerName}
          onChangeText={setCustomerName}
        />
        <TextInput
          style={styles.input}
          placeholder="Table Number (e.g., Table 4)"
          value={tableNumber}
          onChangeText={setTableNumber}
        />

        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Total</Text>
          <Text style={styles.totalValue}>${totalAmount.toFixed(2)}</Text>
        </View>

        <TouchableOpacity
          style={[styles.orderButton, submitting && styles.disabledBtn]}
          onPress={handlePlaceOrder}
          disabled={submitting}
        >
          <Text style={styles.orderButtonText}>
            {submitting ? 'Sending Order...' : 'Place Order'}
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 6,
  },
  list: {
    padding: 16,
  },
  checkoutBox: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderTopWidth: 1,
    borderColor: '#E5E7EB',
  },
  input: {
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    padding: 12,
    marginBottom: 10,
    fontSize: 15,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 10,
  },
  totalLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
  },
  totalValue: {
    fontSize: 20,
    fontWeight: '800',
    color: '#111827',
  },
  orderButton: {
    backgroundColor: '#EA580C',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  disabledBtn: {
    opacity: 0.6,
  },
  orderButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
});