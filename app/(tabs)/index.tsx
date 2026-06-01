import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Alert,
  FlatList,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import {
  API_URL,
  Phone,
  cartStore,
  formatCurrency,
  getPhoneBrand,
  getPhoneImage,
  getPhoneName,
  getPhonePrice,
} from "../../lib/phoneStore";

const QUICK_BRANDS = ["Tat ca", "Apple", "Samsung", "Xiaomi", "Oppo", "Google"];

export default function PhoneHubHome() {
  const [phones, setPhones] = useState<Phone[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchText, setSearchText] = useState("");
  const [selectedBrand, setSelectedBrand] = useState("Tat ca");

  const loadPhones = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch(API_URL);
      if (!response.ok) {
        throw new Error("Khong the tai danh sach san pham.");
      }
      const data = await response.json();
      setPhones(Array.isArray(data) ? data : []);
    } catch (error) {
      Alert.alert("PhoneHub", "Khong the ket noi MockAPI. Vui long thu lai.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPhones();
  }, [loadPhones]);

  const filteredPhones = useMemo(() => {
    const keyword = searchText.trim().toLowerCase();
    return phones.filter((phone) => {
      const matchesBrand =
        selectedBrand === "Tat ca" ||
        getPhoneBrand(phone).toLowerCase().includes(selectedBrand.toLowerCase());
      const haystack = `${getPhoneName(phone)} ${getPhoneBrand(phone)} ${phone.type || ""} ${
        phone.screen || ""
      } ${phone.backCamera || ""} ${phone.frontCamera || ""}`.toLowerCase();
      return matchesBrand && haystack.includes(keyword);
    });
  }, [phones, searchText, selectedBrand]);

  function addToCart(phone: Phone) {
    cartStore.add(phone);
    Alert.alert("Gio hang", `Da them ${getPhoneName(phone)} vao gio hang.`);
  }

  function renderPhoneCard({ item }: { item: Phone }) {
    return (
      <TouchableOpacity
        activeOpacity={0.9}
        style={styles.card}
        onPress={() => router.push({ pathname: "/phone/[id]", params: { id: item.id } })}
      >
        <Image source={{ uri: getPhoneImage(item) }} style={styles.productImage} />
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{getPhoneBrand(item)}</Text>
        </View>
        <View style={styles.cardBody}>
          <Text style={styles.productName} numberOfLines={2}>
            {getPhoneName(item)}
          </Text>
          <Text style={styles.productMeta} numberOfLines={1}>
            {item.screen || "Smartphone chinh hang"}
          </Text>
          <Text style={styles.price}>{formatCurrency(getPhonePrice(item))}</Text>
          <TouchableOpacity style={styles.addButton} onPress={() => addToCart(item)}>
            <Ionicons name="cart-outline" size={18} color="#ffffff" />
            <Text style={styles.addButtonText}>Them gio</Text>
          </TouchableOpacity>
        </View>
      </TouchableOpacity>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <View>
            <Text style={styles.eyebrow}>PhoneHub</Text>
            <Text style={styles.title}>Dien thoai chinh hang</Text>
          </View>
          <TouchableOpacity style={styles.refreshButton} onPress={loadPhones}>
            <Ionicons name="refresh" size={21} color="#1d2433" />
          </TouchableOpacity>
        </View>

        <View style={styles.searchBox}>
          <Ionicons name="search" size={20} color="#8a94a6" />
          <TextInput
            style={styles.searchInput}
            placeholder="Tim iPhone, Samsung, Xiaomi..."
            placeholderTextColor="#8a94a6"
            value={searchText}
            onChangeText={setSearchText}
          />
        </View>

        <View style={styles.hero}>
          <Image
            source={{
              uri: "https://images.unsplash.com/photo-1616348436168-de43ad0db179?w=1200",
            }}
            style={styles.heroImage}
          />
          <View style={styles.heroOverlay}>
            <Text style={styles.heroTitle}>Flash sale thang 6</Text>
            <Text style={styles.heroText}>Len doi smartphone, gia tot moi ngay.</Text>
          </View>
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.brandList}
        >
          {QUICK_BRANDS.map((brand) => (
            <TouchableOpacity
              key={brand}
              style={[styles.brandPill, selectedBrand === brand && styles.brandPillActive]}
              onPress={() => setSelectedBrand(brand)}
            >
              <Text style={[styles.brandText, selectedBrand === brand && styles.brandTextActive]}>
                {brand}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        <View style={styles.listHeader}>
          <Text style={styles.sectionTitle}>San pham noi bat</Text>
          <Text style={styles.countText}>{filteredPhones.length} may</Text>
        </View>

        {loading ? (
          <Text style={styles.statusText}>Dang tai san pham...</Text>
        ) : (
          <FlatList
            data={filteredPhones}
            keyExtractor={(item) => item.id}
            renderItem={renderPhoneCard}
            numColumns={2}
            columnWrapperStyle={styles.cardRow}
            scrollEnabled={false}
            ListEmptyComponent={<Text style={styles.statusText}>Chua co san pham phu hop.</Text>}
          />
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f4f6fb" },
  header: {
    paddingTop: 54,
    paddingHorizontal: 18,
    paddingBottom: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  eyebrow: { color: "#ff6b00", fontSize: 14, fontWeight: "800" },
  title: { color: "#121826", fontSize: 26, fontWeight: "900", marginTop: 3 },
  refreshButton: {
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
  searchBox: {
    marginHorizontal: 18,
    backgroundColor: "#ffffff",
    borderRadius: 16,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    height: 50,
    elevation: 2,
    shadowColor: "#1d2433",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
  },
  searchInput: { flex: 1, color: "#121826", fontSize: 15, paddingLeft: 10 },
  hero: {
    height: 172,
    margin: 18,
    borderRadius: 22,
    overflow: "hidden",
    backgroundColor: "#121826",
  },
  heroImage: { width: "100%", height: "100%" },
  heroOverlay: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    padding: 18,
    backgroundColor: "rgba(18,24,38,0.52)",
  },
  heroTitle: { color: "#ffffff", fontSize: 23, fontWeight: "900" },
  heroText: { color: "#eef2ff", fontSize: 14, marginTop: 4 },
  brandList: { paddingHorizontal: 18, paddingBottom: 18 },
  brandPill: {
    paddingHorizontal: 16,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#ffffff",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  brandPillActive: { backgroundColor: "#121826" },
  brandText: { color: "#4b5565", fontSize: 13, fontWeight: "800" },
  brandTextActive: { color: "#ffffff" },
  listHeader: {
    paddingHorizontal: 18,
    paddingTop: 2,
    paddingBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  sectionTitle: { color: "#121826", fontSize: 18, fontWeight: "900" },
  countText: { color: "#8a94a6", fontSize: 13, fontWeight: "800" },
  statusText: {
    color: "#6b7280",
    textAlign: "center",
    paddingVertical: 28,
    fontSize: 14,
    fontWeight: "700",
  },
  cardRow: { paddingHorizontal: 14 },
  card: {
    flex: 1,
    marginHorizontal: 4,
    marginBottom: 12,
    backgroundColor: "#ffffff",
    borderRadius: 20,
    overflow: "hidden",
    elevation: 3,
    shadowColor: "#1d2433",
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
  },
  productImage: { width: "100%", height: 148, backgroundColor: "#e9eef7" },
  badge: {
    position: "absolute",
    top: 10,
    left: 10,
    backgroundColor: "rgba(18,24,38,0.78)",
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 11,
  },
  badgeText: { color: "#ffffff", fontSize: 11, fontWeight: "800" },
  cardBody: { padding: 12 },
  productName: { color: "#121826", fontSize: 14, fontWeight: "900", minHeight: 38 },
  productMeta: { color: "#8a94a6", fontSize: 12, marginTop: 5, fontWeight: "700" },
  price: { color: "#ff6b00", fontSize: 15, fontWeight: "900", marginTop: 7 },
  addButton: {
    height: 36,
    borderRadius: 12,
    backgroundColor: "#121826",
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    marginTop: 12,
  },
  addButtonText: { color: "#ffffff", fontSize: 12, fontWeight: "900", marginLeft: 6 },
});
