import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { AppliedPromo, CartItem, Language, Product } from "@/lib/types";
import { resolveProductImageUrl } from "@/lib/format";
import { useTelegram, type TelegramContextState } from "@/telegram/useTelegram";

const CART_KEY = "mega_silver_cart_v1";
const WISHLIST_KEY = "mega_silver_wishlist_v1";
const RECENT_KEY = "mega_silver_recent_v1";
const LANG_KEY = "mega_silver_lang_v1";

interface StoreContextValue {
  lang: Language;
  setLang: (lang: Language) => void;
  cart: CartItem[];
  cartCount: number;
  subtotalUzs: number;
  appliedPromo: AppliedPromo | null;
  setAppliedPromo: (promo: AppliedPromo | null) => void;
  cartOpen: boolean;
  setCartOpen: (open: boolean) => void;
  addToCart: (product: Product, size: string | null, qty?: number) => void;
  updateCartQty: (productId: string, size: string | null, qty: number) => void;
  removeFromCart: (productId: string, size: string | null) => void;
  clearCart: () => void;
  wishlist: string[];
  toggleWishlist: (productId: string) => void;
  isWishlisted: (productId: string) => boolean;
  recentlyViewed: string[];
  trackViewed: (productId: string) => void;
  telegram: TelegramContextState;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const telegram = useTelegram();
  const [hydrated, setHydrated] = useState(false);
  const [lang, setLangState] = useState<Language>("uz");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [recentlyViewed, setRecentlyViewed] = useState<string[]>([]);
  const [appliedPromo, setAppliedPromo] = useState<AppliedPromo | null>(null);
  const [cartOpen, setCartOpen] = useState(false);

  useEffect(() => {
    try {
      const savedLang = localStorage.getItem(LANG_KEY);
      if (savedLang === "uz" || savedLang === "ru" || savedLang === "en") setLangState(savedLang);
      const savedCart = localStorage.getItem(CART_KEY);
      if (savedCart) setCart(JSON.parse(savedCart) as CartItem[]);
      const savedWish = localStorage.getItem(WISHLIST_KEY);
      if (savedWish) setWishlist(JSON.parse(savedWish) as string[]);
      const savedRecent = localStorage.getItem(RECENT_KEY);
      if (savedRecent) setRecentlyViewed(JSON.parse(savedRecent) as string[]);
    } catch {
      // Ignore storage errors
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {
      // Ignore
    }
  }, [cart, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist));
    } catch {
      // Ignore
    }
  }, [wishlist, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(RECENT_KEY, JSON.stringify(recentlyViewed));
    } catch {
      // Ignore
    }
  }, [recentlyViewed, hydrated]);

  const setLang = useCallback((next: Language) => {
    setLangState(next);
    try {
      localStorage.setItem(LANG_KEY, next);
    } catch {
      // Ignore
    }
  }, []);

  const addToCart = useCallback(
    (product: Product, size: string | null, qty = 1) => {
      const firstImg = product.images[0];
      const imageUrl = firstImg
        ? resolveProductImageUrl(firstImg.url, firstImg.storage_path)
        : "/images/catalog/prod-ring-silver.jpg";

      setCart((prev) => {
        const idx = prev.findIndex((i) => i.productId === product.id && i.size === size);
        if (idx >= 0) {
          return prev.map((item, i) =>
            i === idx
              ? {
                  ...item,
                  quantity: Math.min(product.stock_quantity, item.quantity + qty),
                  maxStock: product.stock_quantity,
                }
              : item
          );
        }
        return [
          ...prev,
          {
            productId: product.id,
            slug: product.slug,
            name_uz: product.name_uz,
            name_ru: product.name_ru,
            name_en: product.name_en,
            price_uzs: product.price_uzs,
            image: imageUrl,
            size,
            quantity: Math.min(product.stock_quantity, Math.max(1, qty)),
            maxStock: product.stock_quantity,
          },
        ];
      });
      telegram.hapticImpact("light");
    },
    [telegram]
  );

  const updateCartQty = useCallback((productId: string, size: string | null, qty: number) => {
    setCart((prev) => {
      if (qty <= 0) {
        return prev.filter((i) => !(i.productId === productId && i.size === size));
      }
      return prev.map((i) =>
        i.productId === productId && i.size === size
          ? { ...i, quantity: Math.min(i.maxStock, qty) }
          : i
      );
    });
  }, []);

  const removeFromCart = useCallback((productId: string, size: string | null) => {
    setCart((prev) => prev.filter((i) => !(i.productId === productId && i.size === size)));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
    setAppliedPromo(null);
  }, []);

  const toggleWishlist = useCallback(
    (productId: string) => {
      setWishlist((prev) =>
        prev.includes(productId) ? prev.filter((id) => id !== productId) : [productId, ...prev]
      );
      telegram.hapticImpact("light");
    },
    [telegram]
  );

  const isWishlisted = useCallback((productId: string) => wishlist.includes(productId), [wishlist]);

  const trackViewed = useCallback((productId: string) => {
    setRecentlyViewed((prev) => [productId, ...prev.filter((id) => id !== productId)].slice(0, 8));
  }, []);

  const cartCount = useMemo(() => cart.reduce((sum, item) => sum + item.quantity, 0), [cart]);
  const subtotalUzs = useMemo(
    () => cart.reduce((sum, item) => sum + item.price_uzs * item.quantity, 0),
    [cart]
  );

  const value: StoreContextValue = {
    lang,
    setLang,
    cart,
    cartCount,
    subtotalUzs,
    appliedPromo,
    setAppliedPromo,
    cartOpen,
    setCartOpen,
    addToCart,
    updateCartQty,
    removeFromCart,
    clearCart,
    wishlist,
    toggleWishlist,
    isWishlisted,
    recentlyViewed,
    trackViewed,
    telegram,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used within StoreProvider");
  return ctx;
}