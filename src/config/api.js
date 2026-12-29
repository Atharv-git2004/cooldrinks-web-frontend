const isLocalHost =
  typeof window !== "undefined" &&
  (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1");

export const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  (isLocalHost ? "http://localhost:5000" : "https://cooldrinkbackend.onrender.com");

export const getImageUrl = (imgInput, fallback = "/drinks/sprite.jpg") => {
  if (!imgInput) return fallback;
  const raw = typeof imgInput === "string" ? imgInput.trim() : String(imgInput);
  if (!raw) return fallback;

  if (raw.startsWith("http://") || raw.startsWith("https://") || raw.startsWith("data:") || raw.startsWith("blob:")) {
    return raw;
  }

  if (raw.startsWith("/drinks/")) {
    return raw;
  }

  const normalized = raw.replace(/\\/g, "/");
  if (normalized.includes("uploads/")) {
    const cleanPath = normalized.replace(/^\/+/, "");
    return `${API_BASE_URL}/${cleanPath}`;
  }

  if (raw.startsWith("/")) {
    return raw;
  }

  const knownLocalDrinks = new Set([
    "7up.jpg",
    "cocacola.jpg",
    "fanta.jpg",
    "miranda.jpg",
    "monster.jpg",
    "mountaindew.jpg",
    "pepsi.jpg",
    "redbull.jpg",
    "sprite.jpg",
    "sting.jpg",
    "welchs.jpg",
  ]);

  const fileName = normalized.split("/").pop();
  if (knownLocalDrinks.has(fileName.toLowerCase())) {
    return `/drinks/${fileName.toLowerCase()}`;
  }

  return `${API_BASE_URL}/uploads/${encodeURIComponent(fileName)}`;
};

export const getAuthHeaders = () => {
  const token = localStorage.getItem("token");
  return token && token !== "undefined" && token !== "null"
    ? { Authorization: `Bearer ${token}` }
    : {};
};
