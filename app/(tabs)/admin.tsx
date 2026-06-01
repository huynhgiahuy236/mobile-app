import React, { useCallback, useEffect, useState } from "react";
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
import {
  API_URL,
  Phone,
  PhonePayload,
  formatCurrency,
  getPhoneBrand,
  getPhoneDescription,
  getPhoneImage,
  getPhoneName,
  getPhonePrice,
  getPhoneStock,
} from "../../lib/phoneStore";

const EMPTY_FORM = {
  name: "",
  brand: "",
  price: "",
  image: "",
  screen: "",
  backCamera: "",
  frontCamera: "",
  description: "",
  stock: "",
};

export default function AdminScreen() {
  const [phones, setPhones] = useState<Phone[]>([]);
  const [editingPhone, setEditingPhone] = useState<Phone | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const loadPhones = useCallback(async () => {
    try {
      setLoading(true);
      const response = await fetch(API_URL);
      if (!response.ok) {
        throw new Error("Load failed");
      }
      const data = await response.json();
      setPhones(Array.isArray(data) ? data : []);
    } catch (error) {
      Alert.alert("Admin", "Khong the tai danh sach san pham.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPhones();
  }, [loadPhones]);

  function updateField(field: keyof typeof EMPTY_FORM, value: string) {
    setForm((current) => ({ ...current, [field]: value }));
  }

  function resetForm() {
    setEditingPhone(null);
    setForm(EMPTY_FORM);
  }

  function startEdit(phone: Phone) {
    setEditingPhone(phone);
    setForm({
      name: getPhoneName(phone),
      brand: getPhoneBrand(phone),
      price: String(phone.price || ""),
      image: getPhoneImage(phone),
      screen: phone.screen || "",
      backCamera: phone.backCamera || "",
      frontCamera: phone.frontCamera || "",
      description: getPhoneDescription(phone),
      stock: String(getPhoneStock(phone)),
    });
  }

  function normalizeType(brand: string) {
    const value = brand.trim().toLowerCase();
    if (value === "apple") {
      return "iphone";
    }
    return value || "phonehub";
  }

  function buildPayload(): PhonePayload | null {
    if (!form.name.trim() || !form.brand.trim() || !form.price.trim()) {
      Alert.alert("Thieu thong tin", "Vui long nhap ten may, hang va gia ban.");
      return null;
    }

    const image =
      form.image.trim() ||
      "https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=900";
    const description =
      form.description.trim() ||
      "Smartphone chinh hang, bao hanh 12 thang, ho tro tra gop tai PhoneHub.";
    const stock = Number(form.stock) || 10;

    return {
      name: form.name.trim(),
      brand: form.brand.trim(),
      type: normalizeType(form.brand),
      price: Number(form.price) || 0,
      image,
      img: image,
      storage: "",
      ram: "",
      color: "",
      screen: form.screen.trim() || "AMOLED",
      backCamera: form.backCamera.trim() || "50 MP",
      frontCamera: form.frontCamera.trim() || "12 MP",
      description,
      desc: description,
      stock,
      quantity: stock,
    };
  }

  async function savePhone() {
    const payload = buildPayload();
    if (!payload) {
      return;
    }

    try {
      setSaving(true);
      const url = editingPhone ? `${API_URL}/${editingPhone.id}` : API_URL;
      const response = await fetch(url, {
        method: editingPhone ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error("Save failed");
      }

      resetForm();
      await loadPhones();
      Alert.alert("Thanh cong", editingPhone ? "Da cap nhat san pham." : "Da them san pham moi.");
    } catch (error) {
      Alert.alert("Admin", "Khong the luu san pham. Vui long thu lai.");
    } finally {
      setSaving(false);
    }
  }

  function confirmDelete(phone: Phone) {
    Alert.alert("Xoa san pham", `Ban muon xoa ${getPhoneName(phone)}?`, [
      { text: "Huy", style: "cancel" },
      {
        text: "Xoa",
        style: "destructive",
        onPress: async () => {
          try {
            const response = await fetch(`${API_URL}/${phone.id}`, { method: "DELETE" });
            if (!response.ok) {
              throw new Error("Delete failed");
            }
            await loadPhones();
          } catch (error) {
            Alert.alert("Admin", "Khong the xoa san pham.");
          }
        },
      },
    ]);
  }

  function renderAdminItem({ item }: { item: Phone }) {
    return (
      <View style={styles.adminItem}>
        <Image source={{ uri: getPhoneImage(item) }} style={styles.itemImage} />
        <View style={styles.itemContent}>
          <Text style={styles.itemBrand}>{getPhoneBrand(item)}</Text>
          <Text style={styles.itemName} numberOfLines={2}>
            {getPhoneName(item)}
          </Text>
          <Text style={styles.itemPrice}>{formatCurrency(getPhonePrice(item))}</Text>
          <Text style={styles.itemMeta}>Ton kho: {getPhoneStock(item)}</Text>
          <View style={styles.itemActions}>
            <TouchableOpacity style={styles.editButton} onPress={() => startEdit(item)}>
              <Ionicons name="create-outline" size={18} color="#ffffff" />
              <Text style={styles.actionText}>Sua</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.deleteButton} onPress={() => confirmDelete(item)}>
              <Ionicons name="trash-outline" size={18} color="#ffffff" />
              <Text style={styles.actionText}>Xoa</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <View>
            <Text style={styles.eyebrow}>PhoneHub Admin</Text>
            <Text style={styles.title}>Quan ly san pham</Text>
          </View>
          <TouchableOpacity style={styles.refreshButton} onPress={loadPhones}>
            <Ionicons name="refresh" size={21} color="#1d2433" />
          </TouchableOpacity>
        </View>

        <View style={styles.formPanel}>
          <View style={styles.formHeader}>
            <Text style={styles.sectionTitle}>
              {editingPhone ? "Cap nhat san pham" : "Them san pham moi"}
            </Text>
            {editingPhone ? (
              <TouchableOpacity onPress={resetForm}>
                <Text style={styles.cancelText}>Huy sua</Text>
              </TouchableOpacity>
            ) : null}
          </View>

          <TextInput
            style={styles.field}
            placeholder="Ten dien thoai"
            placeholderTextColor="#8a94a6"
            value={form.name}
            onChangeText={(value) => updateField("name", value)}
          />
          <View style={styles.fieldRow}>
            <TextInput
              style={[styles.field, styles.halfField]}
              placeholder="Hang"
              placeholderTextColor="#8a94a6"
              value={form.brand}
              onChangeText={(value) => updateField("brand", value)}
            />
            <TextInput
              style={[styles.field, styles.halfField]}
              placeholder="Gia VND"
              placeholderTextColor="#8a94a6"
              keyboardType="numeric"
              value={form.price}
              onChangeText={(value) => updateField("price", value)}
            />
          </View>
          <TextInput
            style={styles.field}
            placeholder="Link anh san pham"
            placeholderTextColor="#8a94a6"
            value={form.image}
            onChangeText={(value) => updateField("image", value)}
          />
          <TextInput
            style={styles.field}
            placeholder="Man hinh"
            placeholderTextColor="#8a94a6"
            value={form.screen}
            onChangeText={(value) => updateField("screen", value)}
          />
          <View style={styles.fieldRow}>
            <TextInput
              style={[styles.field, styles.halfField]}
              placeholder="Camera sau"
              placeholderTextColor="#8a94a6"
              value={form.backCamera}
              onChangeText={(value) => updateField("backCamera", value)}
            />
            <TextInput
              style={[styles.field, styles.halfField]}
              placeholder="Camera truoc"
              placeholderTextColor="#8a94a6"
              value={form.frontCamera}
              onChangeText={(value) => updateField("frontCamera", value)}
            />
          </View>
          <TextInput
            style={styles.field}
            placeholder="Ton kho"
            placeholderTextColor="#8a94a6"
            keyboardType="numeric"
            value={form.stock}
            onChangeText={(value) => updateField("stock", value)}
          />
          <TextInput
            style={[styles.field, styles.descriptionField]}
            placeholder="Mo ta san pham"
            placeholderTextColor="#8a94a6"
            value={form.description}
            onChangeText={(value) => updateField("description", value)}
            multiline
          />
          <TouchableOpacity style={styles.saveButton} onPress={savePhone} disabled={saving}>
            <Ionicons
              name={editingPhone ? "save-outline" : "add-circle-outline"}
              size={20}
              color="#ffffff"
            />
            <Text style={styles.saveButtonText}>
              {saving ? "Dang luu..." : editingPhone ? "Luu thay doi" : "Them vao MockAPI"}
            </Text>
          </TouchableOpacity>
        </View>

        <View style={styles.listHeader}>
          <Text style={styles.sectionTitle}>Kho san pham</Text>
          <Text style={styles.countText}>{phones.length} may</Text>
        </View>

        {loading ? (
          <Text style={styles.statusText}>Dang tai san pham...</Text>
        ) : (
          <FlatList
            data={phones}
            keyExtractor={(item) => item.id}
            renderItem={renderAdminItem}
            scrollEnabled={false}
            contentContainerStyle={styles.listContent}
            ListEmptyComponent={<Text style={styles.statusText}>Chua co san pham.</Text>}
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
  formPanel: {
    marginHorizontal: 18,
    marginBottom: 18,
    padding: 16,
    backgroundColor: "#ffffff",
    borderRadius: 20,
    elevation: 3,
    shadowColor: "#1d2433",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
  },
  formHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  sectionTitle: { color: "#121826", fontSize: 18, fontWeight: "900" },
  cancelText: { color: "#ff6b00", fontSize: 13, fontWeight: "800" },
  fieldRow: { flexDirection: "row", justifyContent: "space-between" },
  field: {
    minHeight: 46,
    borderRadius: 13,
    backgroundColor: "#f4f6fb",
    paddingHorizontal: 13,
    paddingVertical: 10,
    marginBottom: 10,
    color: "#121826",
    fontSize: 14,
  },
  halfField: { width: "48%" },
  descriptionField: { minHeight: 78, textAlignVertical: "top" },
  saveButton: {
    height: 50,
    borderRadius: 15,
    backgroundColor: "#ff6b00",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  saveButtonText: { color: "#ffffff", fontSize: 15, fontWeight: "900", marginLeft: 8 },
  listHeader: {
    paddingHorizontal: 18,
    paddingTop: 2,
    paddingBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  countText: { color: "#8a94a6", fontSize: 13, fontWeight: "800" },
  statusText: {
    color: "#6b7280",
    textAlign: "center",
    paddingVertical: 28,
    fontSize: 14,
    fontWeight: "700",
  },
  listContent: { paddingHorizontal: 18, paddingBottom: 110 },
  adminItem: {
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
  itemImage: { width: 100, height: 116, borderRadius: 16, backgroundColor: "#e9eef7" },
  itemContent: { flex: 1, paddingLeft: 12 },
  itemBrand: { color: "#ff6b00", fontSize: 12, fontWeight: "900" },
  itemName: { color: "#121826", fontSize: 16, fontWeight: "900", marginTop: 4 },
  itemPrice: { color: "#121826", fontSize: 15, fontWeight: "900", marginTop: 8 },
  itemMeta: { color: "#8a94a6", fontSize: 12, fontWeight: "800", marginTop: 3 },
  itemActions: { flexDirection: "row", alignItems: "center", marginTop: 12 },
  editButton: {
    height: 36,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: "#121826",
    flexDirection: "row",
    alignItems: "center",
    marginRight: 8,
  },
  deleteButton: {
    height: 36,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: "#d9480f",
    flexDirection: "row",
    alignItems: "center",
  },
  actionText: { color: "#ffffff", fontSize: 13, fontWeight: "900", marginLeft: 6 },
});
