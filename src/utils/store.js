import { getImageUrl } from "../config/api";

export const STORE_EVENT = "arcticsip:store";

export const notifyStoreChange = () => {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(STORE_EVENT));
    window.dispatchEvent(new Event("storage"));
  }
};

const safeParse = (key, fallback = []) => {
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : fallback;
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
};

export const getLocalCart = () => safeParse("cart", []);

export const saveLocalCart = (items) => {
  localStorage.setItem("cart", JSON.stringify(items));
  notifyStoreChange();
};

export const addToLocalCart = (product, quantity = 1) => {
  const cart = getLocalCart();
  const productId = String(product._id || product.id || product.productId);
  const existingIdx = cart.findIndex((i) => String(i.productId || i.id || i._id) === productId);

  if (existingIdx > -1) {
    cart[existingIdx].quantity = (Number(cart[existingIdx].quantity) || 1) + Number(quantity || 1);
  } else {
    cart.push({
      id: productId,
      _id: productId,
      productId,
      title: product.title || "Arctic Sip Drink",
      subtitle: product.subtitle || "",
      price: Number(product.price) || 49,
      originalPrice: product.originalPrice ? Number(product.originalPrice) : undefined,
      quantity: Number(quantity) || 1,
      img: getImageUrl(product.img || product.bottleImage || product.displayImage),
      bgColor: product.bgColor || "#06b6d4",
      volume: product.volume || "330 ml",
      category: product.category || "Chilled",
    });
  }

  saveLocalCart(cart);
  return cart;
};

export const updateLocalCartQty = (id, quantity) => {
  const targetId = String(id);
  const cart = getLocalCart().map((item) => {
    const itemId = String(item._id || item.productId || item.id);
    return itemId === targetId ? { ...item, quantity: Math.max(1, Number(quantity) || 1) } : item;
  });
  saveLocalCart(cart);
  return cart;
};

export const removeFromLocalCart = (id) => {
  const targetId = String(id);
  const cart = getLocalCart().filter(
    (item) => String(item._id) !== targetId && String(item.productId) !== targetId && String(item.id) !== targetId
  );
  saveLocalCart(cart);
  return cart;
};

export const clearLocalCart = () => {
  localStorage.removeItem("cart");
  notifyStoreChange();
};

export const getLocalWishlist = () => safeParse("wishlist", []);

export const saveLocalWishlist = (items) => {
  localStorage.setItem("wishlist", JSON.stringify(items));
  notifyStoreChange();
};

export const toggleLocalWishlist = (product) => {
  const list = getLocalWishlist();
  const productId = String(product._id || product.id || product.productId);
  const exists = list.some((i) => String(i.productId || i.id || i._id) === productId);

  let next;
  if (exists) {
    next = list.filter((i) => String(i.productId || i.id || i._id) !== productId);
  } else {
    next = [
      ...list,
      {
        id: productId,
        productId,
        title: product.title || "Arctic Sip Drink",
        subtitle: product.subtitle || "",
        price: Number(product.price) || 49,
        originalPrice: product.originalPrice ? Number(product.originalPrice) : undefined,
        img: getImageUrl(product.img || product.bottleImage || product.displayImage),
        bgColor: product.bgColor || "#06b6d4",
        category: product.category || "Chilled",
        volume: product.volume || "330 ml",
      },
    ];
  }

  saveLocalWishlist(next);
  return { added: !exists, items: next };
};

export const getLocalOrders = () => safeParse("orders", []);

export const saveLocalOrders = (orders) => {
  localStorage.setItem("orders", JSON.stringify(orders));
  notifyStoreChange();
};
