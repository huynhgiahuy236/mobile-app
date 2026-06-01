import React, { useEffect, useState } from "react";
import {
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import {
  API_URL,
  Phone,
  cartStore,
  formatCurrency,
  getPhoneBrand,
  getPhoneDescription,
  getPhoneImage,
  getPhoneName,
  getPhonePrice,
  getPhoneStock,
} from "../../lib/phoneStore";

export default function PhoneDetailScreen() {
  const params = useLocalSearchParams<{ id: string }>();
  const [phone, setPhone] = useState<Phone | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadPhone() {
      try {
        setLoading(true);
        const response = await fetch(`${API_URL}/${params.id}`);
        if (!response.ok) {
          throw new Error("Not found");
        }
        const data = await response.json();
        setPhone(data);
      } catch (error) {
        Alert.alert("PhoneHub", "Khong the tai chi tiet san pham.");
      } finally {
        setLoading(false);
      }
    }

    if (params.id) {
      loadPhone();
    }
  }, [params.id]);

  function addToCart() {
    if (!phone) {
      return;
    }
    cartStore.add(phone);
    Alert.alert("Gio hang", `Da them ${getPhoneName(phone)} vao gio hang.`);
  }

  if (loading) {
    return (
      <View style={styles.centerPage}>
        <Text style={styles.statusText}>Dang tai chi tiet...</Text>
      </View>
    );
  }

  if (!phone) {
    return (
      <View style={styles.centerPage}>
        <Text style={styles.statusText}>Khong tim thay san pham.</Text>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Text style={styles.backButtonText}>Quay lai</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <View style={styles.imageWrap}>
          <Image source={{ uri: getPhoneImage(phone) }} style={styles.image} />
          <TouchableOpacity style={styles.topButton} onPress={() => router.back()}>
            <Ionicons name="chevron-back" size={23} color="#121826" />
          </TouchableOpacity>
        </View>

        <View style={styles.detailPanel}>
          <Text style={styles.brand}>{getPhoneBrand(phone)}</Text>
          <Text style={styles.name}>{getPhoneName(phone)}</Text>
          <Text style={styles.price}>{formatCurrency(getPhonePrice(phone))}</Text>

          <View style={styles.specGrid}>
            <View style={styles.specBox}>
              <Ionicons name="hardware-chip-outline" size={20} color="#ff6b00" />
              <Text style={styles.specLabel}>Man hinh</Text>
              <Text style={styles.specValue}>{phone.screen || "AMOLED"}</Text>
            </View>
            <View style={styles.specBox}>
              <Ionicons name="server-outline" size={20} color="#ff6b00" />
              <Text style={styles.specLabel}>Camera sau</Text>
              <Text style={styles.specValue}>{phone.backCamera || "50 MP"}</Text>
            </View>
            <View style={styles.specBox}>
              <Ionicons name="color-palette-outline" size={20} color="#ff6b00" />
              <Text style={styles.specLabel}>Camera truoc</Text>
              <Text style={styles.specValue}>{phone.frontCamera || "12 MP"}</Text>
            </View>
            <View style={styles.specBox}>
              <Ionicons name="cube-outline" size={20} color="#ff6b00" />
              <Text style={styles.specLabel}>Ton kho</Text>
              <Text style={styles.specValue}>{getPhoneStock(phone)}</Text>
            </View>
          </View>

          <Text style={styles.sectionTitle}>Mo ta</Text>
          <Text style={styles.description}>
            {getPhoneDescription(phone) ||
              "May moi chinh hang, ngoai hinh cao cap, hieu nang on dinh, bao hanh 12 thang tai PhoneHub."}
          </Text>
        </View>
      </ScrollView>

      <View style={styles.bottomBar}>
        <TouchableOpacity style={styles.cartButton} onPress={addToCart}>
          <Ionicons name="cart-outline" size={21} color="#ffffff" />
          <Text style={styles.cartButtonText}>Them vao gio</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f4f6fb" },
  content: { paddingBottom: 120 },
  centerPage: {
    flex: 1,
    backgroundColor: "#f4f6fb",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  statusText: { color: "#6b7280", fontSize: 15, fontWeight: "800", textAlign: "center" },
  backButton: {
    marginTop: 16,
    height: 44,
    paddingHorizontal: 18,
    borderRadius: 14,
    backgroundColor: "#121826",
    justifyContent: "center",
  },
  backButtonText: { color: "#ffffff", fontSize: 14, fontWeight: "900" },
  imageWrap: {
    height: 390,
    backgroundColor: "#e9eef7",
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
    overflow: "hidden",
  },
  image: { width: "100%", height: "100%" },
  topButton: {
    position: "absolute",
    top: 54,
    left: 18,
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#ffffff",
    alignItems: "center",
    justifyContent: "center",
    elevation: 4,
    shadowColor: "#1d2433",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  detailPanel: {
    margin: 18,
    padding: 18,
    backgroundColor: "#ffffff",
    borderRadius: 24,
    elevation: 4,
    shadowColor: "#1d2433",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.09,
    shadowRadius: 14,
  },
  brand: { color: "#ff6b00", fontSize: 14, fontWeight: "900" },
  name: { color: "#121826", fontSize: 27, fontWeight: "900", marginTop: 5 },
  price: { color: "#ff6b00", fontSize: 24, fontWeight: "900", marginTop: 10 },
  specGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginTop: 20,
  },
  specBox: {
    width: "48%",
    backgroundColor: "#f4f6fb",
    borderRadius: 18,
    padding: 14,
    marginBottom: 12,
  },
  specLabel: { color: "#8a94a6", fontSize: 12, fontWeight: "800", marginTop: 8 },
  specValue: { color: "#121826", fontSize: 15, fontWeight: "900", marginTop: 2 },
  sectionTitle: { color: "#121826", fontSize: 18, fontWeight: "900", marginTop: 8 },
  description: { color: "#596273", fontSize: 15, lineHeight: 23, marginTop: 9 },
  bottomBar: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 28,
    backgroundColor: "#ffffff",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    elevation: 18,
    shadowColor: "#1d2433",
    shadowOffset: { width: 0, height: -6 },
    shadowOpacity: 0.09,
    shadowRadius: 18,
  },
  cartButton: {
    height: 54,
    borderRadius: 17,
    backgroundColor: "#ff6b00",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  cartButtonText: { color: "#ffffff", fontSize: 16, fontWeight: "900", marginLeft: 8 },
});
