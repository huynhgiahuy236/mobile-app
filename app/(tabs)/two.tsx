import React, { useEffect, useMemo, useState } from "react";
import {
  Alert,
  FlatList,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import {
  CartItem,
  cartStore,
  formatCurrency,
  getPhoneBrand,
  getPhoneImage,
  getPhoneName,
  getPhonePrice,
} from "../../lib/phoneStore";

export default function CartScreen() {
  const [items, setItems] = useState<CartItem[]>(cartStore.getItems());

  useEffect(() => {
    return cartStore.subscribe(() => setItems(cartStore.getItems()));
  }, []);

  const total = useMemo(
    () => items.reduce((sum, item) => sum + getPhonePrice(item) * item.quantity, 0),
    [items]
  );

  function checkout() {
    if (items.length === 0) {
      Alert.alert("Gio hang", "Gio hang dang trong.");
      return;
    }

    Alert.alert("Dat hang thanh cong", "PhoneHub da ghi nhan don hang cua ban.");
    cartStore.clear();
  }

  function renderCartItem({ item }: { item: CartItem }) {
    return (
      <View style={styles.cartItem}>
        <Image source={{ uri: getPhoneImage(item) }} style={styles.itemImage} />
        <View style={styles.itemContent}>
          <Text style={styles.brand}>{getPhoneBrand(item)}</Text>
          <Text style={styles.name} numberOfLines={2}>
            {getPhoneName(item)}
          </Text>
          <Text style={styles.price}>{formatCurrency(getPhonePrice(item))}</Text>
          <View style={styles.quantityRow}>
            <TouchableOpacity style={styles.qtyButton} onPress={() => cartStore.decrease(item.id)}>
              <Ionicons name="remove" size={17} color="#121826" />
            </TouchableOpacity>
            <Text style={styles.quantity}>{item.quantity}</Text>
            <TouchableOpacity style={styles.qtyButton} onPress={() => cartStore.increase(item.id)}>
              <Ionicons name="add" size={17} color="#121826" />
            </TouchableOpacity>
            <TouchableOpacity style={styles.removeButton} onPress={() => cartStore.remove(item.id)}>
              <Ionicons name="trash-outline" size={18} color="#d9480f" />
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.eyebrow}>PhoneHub</Text>
        <Text style={styles.title}>Gio hang cua ban</Text>
      </View>

      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        renderItem={renderCartItem}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Ionicons name="cart-outline" size={58} color="#c4cad6" />
            <Text style={styles.emptyTitle}>Chua co san pham</Text>
            <Text style={styles.emptyText}>Hay them mot chiec dien thoai tu cua hang.</Text>
          </View>
        }
      />

      <View style={styles.summary}>
        <View>
          <Text style={styles.summaryLabel}>Tong thanh toan</Text>
          <Text style={styles.summaryTotal}>{formatCurrency(total)}</Text>
        </View>
        <TouchableOpacity style={styles.checkoutButton} onPress={checkout}>
          <Ionicons name="card-outline" size={20} color="#ffffff" />
          <Text style={styles.checkoutText}>Dat hang</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f4f6fb" },
  header: { paddingTop: 58, paddingHorizontal: 18, paddingBottom: 16 },
  eyebrow: { color: "#ff6b00", fontSize: 14, fontWeight: "800" },
  title: { color: "#121826", fontSize: 27, fontWeight: "900", marginTop: 3 },
  listContent: { paddingHorizontal: 18, paddingBottom: 150 },
  cartItem: {
    flexDirection: "row",
    backgroundColor: "#ffffff",
    borderRadius: 20,
    padding: 12,
    marginBottom: 12,
    elevation: 3,
    shadowColor: "#1d2433",
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
  },
  itemImage: { width: 104, height: 116, borderRadius: 16, backgroundColor: "#e9eef7" },
  itemContent: { flex: 1, paddingLeft: 12 },
  brand: { color: "#ff6b00", fontSize: 12, fontWeight: "900" },
  name: { color: "#121826", fontSize: 16, fontWeight: "900", marginTop: 4 },
  price: { color: "#121826", fontSize: 15, fontWeight: "900", marginTop: 8 },
  quantityRow: { flexDirection: "row", alignItems: "center", marginTop: 12 },
  qtyButton: {
    width: 32,
    height: 32,
    borderRadius: 11,
    backgroundColor: "#f4f6fb",
    alignItems: "center",
    justifyContent: "center",
  },
  quantity: { minWidth: 34, textAlign: "center", color: "#121826", fontWeight: "900" },
  removeButton: {
    width: 36,
    height: 32,
    borderRadius: 11,
    backgroundColor: "#fff3ed",
    alignItems: "center",
    justifyContent: "center",
    marginLeft: 10,
  },
  emptyBox: {
    marginTop: 80,
    alignItems: "center",
    padding: 28,
    backgroundColor: "#ffffff",
    borderRadius: 22,
  },
  emptyTitle: { color: "#121826", fontSize: 18, fontWeight: "900", marginTop: 14 },
  emptyText: { color: "#8a94a6", fontSize: 14, marginTop: 6, textAlign: "center" },
  summary: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 18,
    paddingTop: 16,
    paddingBottom: 28,
    backgroundColor: "#ffffff",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    elevation: 18,
    shadowColor: "#1d2433",
    shadowOffset: { width: 0, height: -6 },
    shadowOpacity: 0.09,
    shadowRadius: 18,
  },
  summaryLabel: { color: "#8a94a6", fontSize: 13, fontWeight: "800" },
  summaryTotal: { color: "#ff6b00", fontSize: 21, fontWeight: "900", marginTop: 3 },
  checkoutButton: {
    height: 50,
    paddingHorizontal: 20,
    borderRadius: 16,
    backgroundColor: "#121826",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  checkoutText: { color: "#ffffff", fontSize: 15, fontWeight: "900", marginLeft: 8 },
});
