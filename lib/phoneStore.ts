export type Phone = {
  id: string;
  name?: string;
  title?: string;
  brand?: string;
  type?: string;
  price?: number | string;
  image?: string;
  img?: string;
  thumbnail?: string;
  avatar?: string;
  storage?: string;
  ram?: string;
  color?: string;
  description?: string;
  desc?: string;
  decs?: string;
  screen?: string;
  backCamera?: string;
  frontCamera?: string;
  stock?: number | string;
  quantity?: number | string;
};

export type PhonePayload = {
  name: string;
  brand: string;
  type: string;
  price: number;
  image: string;
  img: string;
  storage: string;
  ram: string;
  color: string;
  screen?: string;
  backCamera?: string;
  frontCamera?: string;
  description: string;
  desc: string;
  stock: number;
  quantity: number;
};

export type CartItem = Phone & {
  quantity: number;
};

export const API_URL = "https://69cfbef7a4647a9fc675e9d2.mockapi.io/phone/phone";

let cartItems: CartItem[] = [];
const listeners = new Set<() => void>();

function notifyCartListeners() {
  listeners.forEach((listener) => listener());
}

export const cartStore = {
  subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
    };
  },
  getItems() {
    return [...cartItems];
  },
  add(phone: Phone) {
    cartItems = cartItems.some((item) => item.id === phone.id)
      ? cartItems.map((item) =>
          item.id === phone.id ? { ...item, quantity: item.quantity + 1 } : item
        )
      : [...cartItems, { ...phone, quantity: 1 }];
    notifyCartListeners();
  },
  increase(id: string) {
    cartItems = cartItems.map((item) =>
      item.id === id ? { ...item, quantity: item.quantity + 1 } : item
    );
    notifyCartListeners();
  },
  decrease(id: string) {
    cartItems = cartItems
      .map((item) =>
        item.id === id ? { ...item, quantity: Math.max(0, item.quantity - 1) } : item
      )
      .filter((item) => item.quantity > 0);
    notifyCartListeners();
  },
  remove(id: string) {
    cartItems = cartItems.filter((item) => item.id !== id);
    notifyCartListeners();
  },
  clear() {
    cartItems = [];
    notifyCartListeners();
  },
};

export function getPhoneName(phone: Phone) {
  return phone.name || phone.title || "PhoneHub Smartphone";
}

export function getPhoneBrand(phone: Phone) {
  const rawBrand = String(phone.brand || phone.type || "").toLowerCase();

  if (rawBrand.includes("iphone") || rawBrand.includes("apple")) {
    return "Apple";
  }
  if (rawBrand.includes("samsung")) {
    return "Samsung";
  }
  if (rawBrand.includes("xiaomi")) {
    return "Xiaomi";
  }
  if (rawBrand.includes("oppo")) {
    return "Oppo";
  }
  if (rawBrand.includes("google")) {
    return "Google";
  }
  if (rawBrand.includes("oneplus")) {
    return "OnePlus";
  }

  return phone.brand || phone.type || "PhoneHub";
}

export function getPhonePrice(phone: Phone) {
  const value = Number(phone.price || 0);
  return Number.isFinite(value) ? value : 0;
}

export function getPhoneImage(phone: Phone) {
  return (
    phone.image ||
    phone.img ||
    phone.thumbnail ||
    phone.avatar ||
    "https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=900"
  );
}

export function getPhoneDescription(phone: Phone) {
  return phone.description || phone.desc || phone.decs || "";
}

export function getPhoneStock(phone: Phone) {
  return phone.stock || phone.quantity || "0";
}

export function formatCurrency(value: number | string | undefined) {
  const numberValue = Number(value || 0);
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(Number.isFinite(numberValue) ? numberValue : 0);
}
