import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { CartItem } from '../../types/database';

interface Props {
  item: CartItem;
  onUpdateQuantity: (id: string, delta: number) => void;
}

export function CartItemRow({ item, onUpdateQuantity }: Props) {
  const subtotal = Number(item.menuItem.price) * item.quantity;

  return (
    <View style={styles.row}>
      <View style={styles.details}>
        <Text style={styles.name}>{item.menuItem.name}</Text>
        <Text style={styles.unitPrice}>
          ${Number(item.menuItem.price).toFixed(2)} each
        </Text>
      </View>

      <View style={styles.controls}>
        <TouchableOpacity
          style={styles.qtyBtn}
          onPress={() => onUpdateQuantity(item.menuItem.id, -1)}
        >
          <Text style={styles.qtyBtnText}>-</Text>
        </TouchableOpacity>
        <Text style={styles.qtyText}>{item.quantity}</Text>
        <TouchableOpacity
          style={styles.qtyBtn}
          onPress={() => onUpdateQuantity(item.menuItem.id, 1)}
        >
          <Text style={styles.qtyBtnText}>+</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.subtotal}>${subtotal.toFixed(2)}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    padding: 14,
    borderRadius: 10,
    marginBottom: 10,
  },
  details: {
    flex: 1,
  },
  name: {
    fontSize: 15,
    fontWeight: '600',
    color: '#111827',
  },
  unitPrice: {
    fontSize: 13,
    color: '#6B7280',
    marginTop: 2,
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 12,
  },
  qtyBtn: {
    width: 28,
    height: 28,
    borderRadius: 6,
    backgroundColor: '#F3F4F6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  qtyBtnText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
  },
  qtyText: {
    marginHorizontal: 10,
    fontSize: 15,
    fontWeight: '600',
  },
  subtotal: {
    fontSize: 15,
    fontWeight: '700',
    color: '#111827',
    minWidth: 60,
    textAlign: 'right',
  },
});