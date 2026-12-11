"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { flushSync } from "react-dom";
import { useRouter } from "next/navigation";
import type { AuthUser, CartItem, CoachingPackageDTO } from "@/types/domain";

export type ThemeTransitionOrigin =
  | React.MouseEvent<HTMLElement>
  | HTMLElement
  | { x: number; y: number }
  | null
  | undefined;

interface ViewTransitionLike {
  ready: Promise<void>;
  finished: Promise<void>;
  updateCallbackDone: Promise<void>;
  skipTransition: () => void;
}

type DocumentWithViewTransition = Document & {
  startViewTransition?: (
    callback: () => void | Promise<void>
  ) => ViewTransitionLike;
};

function resolveThemeOrigin(origin?: ThemeTransitionOrigin): {
  x: number;
  y: number;
} {
  if (typeof window === "undefined") {
    return { x: 0, y: 0 };
  }

  const fallback = {
    x: window.innerWidth / 2,
    y: window.innerHeight / 2,
  };

  if (!origin) return fallback;

  if (
    "x" in origin &&
    "y" in origin &&
    typeof origin.x === "number" &&
    typeof origin.y === "number"
  ) {
    return { x: origin.x, y: origin.y };
  }

  if (typeof HTMLElement !== "undefined" && origin instanceof HTMLElement) {
    const rect = origin.getBoundingClientRect();
    if (rect.width > 0 || rect.height > 0) {
      return {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
      };
    }
    return fallback;
  }

  if ("currentTarget" in origin && origin.currentTarget) {
    const rect = origin.currentTarget.getBoundingClientRect();
    if (rect.width > 0 || rect.height > 0) {
      return {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
      };
    }
    if (origin.clientX > 0 || origin.clientY > 0) {
      return { x: origin.clientX, y: origin.clientY };
    }
  }

  return fallback;
}

export interface SupplementTransitionState {
  active: boolean;
  target: "store" | "section" | null;
  phase: "fly" | "split";
  originX: number;
  originY: number;
}

interface AppContextValue {
  user: AuthUser | null;
  authLoading: boolean;
  setUser: (u: AuthUser | null) => void;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;

  cart: CartItem[];
  totalQuantity: number;
  subtotal: number;
  addToCart: (item: Omit<CartItem, "quantity">, qty?: number) => void;
  updateCartQuantity: (variantId: string, quantity: number) => void;
  removeFromCart: (variantId: string) => void;
  clearCart: () => void;

  isCartOpen: boolean;
  setCartOpen: (open: boolean) => void;

  authModalTab: "login" | "register" | null;
  openAuthModal: (tab: "login" | "register") => void;
  closeAuthModal: () => void;

  selectedCoachingPkg: CoachingPackageDTO | null;
  coachingPackages: CoachingPackageDTO[];
  setCoachingPackages: (pkgs: CoachingPackageDTO[]) => void;
  openCoachingModal: (pkg?: CoachingPackageDTO | null) => void;
  closeCoachingModal: () => void;

  isTdeeOpen: boolean;
  setTdeeOpen: (open: boolean) => void;

  isChatOpen: boolean;
  setChatOpen: (open: boolean) => void;

  is3DEnabled: boolean;
  toggle3D: () => void;

  modelMaterialMode: "stage-tan" | "obsidian-marble";
  toggleModelMaterialMode: () => void;

  theme: "dark" | "light";
  setThemeMode: (mode: "dark" | "light", origin?: ThemeTransitionOrigin) => void;
  toggleTheme: (origin?: ThemeTransitionOrigin) => void;

  themeAutoNotice: { open: boolean; reason: string } | null;
  dismissThemeAutoNotice: () => void;

  supplementTransition: SupplementTransitionState;
  triggerSupplementTransition: (
    target: "store" | "section",
    originEl?: HTMLElement | null
  ) => void;
  skipSupplementTransition: () => void;

  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

const CART_STORAGE_KEY = "jelyos_cart_v1";

export function AppProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartHydrated, setCartHydrated] = useState(false);

  const [isCartOpen, setCartOpen] = useState(false);
  const [authModalTab, setAuthModalTab] = useState<"login" | "register" | null>(
    null
  );
  const [selectedCoachingPkg, setSelectedCoachingPkg] =
    useState<CoachingPackageDTO | null>(null);
  const [coachingPackages, setCoachingPackages] = useState<
    CoachingPackageDTO[]
  >([]);
  const [isTdeeOpen, setTdeeOpen] = useState(false);
  const [isChatOpen, setChatOpen] = useState(false);
  const [is3DEnabled, setIs3DEnabled] = useState(true);
  const [modelMaterialMode, setModelMaterialMode] = useState<
    "stage-tan" | "obsidian-marble"
  >("stage-tan");
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const themeRef = useRef<"dark" | "light">("dark");
  const activeThemeTransitionIdRef = useRef(0);
  const fallbackThemeTimerRef = useRef<number | null>(null);
  const [themeAutoNotice, setThemeAutoNotice] = useState<{
    open: boolean;
    reason: string;
  } | null>(null);
  const [supplementTransition, setSupplementTransition] =
    useState<SupplementTransitionState>({
      active: false,
      target: null,
      phase: "fly",
      originX: 0.5,
      originY: 0.08,
    });
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced) setIs3DEnabled(false);

      const savedTheme = localStorage.getItem("jelyos_theme_v1");
      const noticeSeen = sessionStorage.getItem("jelyos_theme_notice_seen");
      const isChromeDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
      const hour = new Date().getHours();
      const isEvening = hour >= 19 || hour < 6;

      if (savedTheme === "light" || savedTheme === "dark") {
        themeRef.current = savedTheme;
        setTheme(savedTheme);
        document.documentElement.dataset.theme = savedTheme;
      } else if (isChromeDark || isEvening) {
        themeRef.current = "dark";
        setTheme("dark");
        document.documentElement.dataset.theme = "dark";
        if (!noticeSeen) {
          let reason = "";
          if (isChromeDark && isEvening) {
            reason =
              "Trình duyệt Chrome của bạn đang dùng nền tối và hiện tại đã sau 19:00 tối.";
          } else if (isChromeDark) {
            reason =
              "Trình duyệt Chrome của bạn đang cài đặt giao diện nền tối (Dark Mode).";
          } else {
            reason =
              "Hiện tại đang là buổi tối (sau 19:00), chế độ tối giúp dịu mắt hơn.";
          }
          setThemeAutoNotice({ open: true, reason });
        }
      } else {
        themeRef.current = "light";
        setTheme("light");
        document.documentElement.dataset.theme = "light";
      }
    }
  }, []);

  useEffect(() => {
    return () => {
      if (fallbackThemeTimerRef.current !== null) {
        window.clearTimeout(fallbackThemeTimerRef.current);
      }
    };
  }, []);

  const applyThemeWithCircularTransition = useCallback(
    (next: "dark" | "light", origin?: ThemeTransitionOrigin) => {
      if (typeof window === "undefined") {
        themeRef.current = next;
        setTheme(next);
        return;
      }

      const root = document.documentElement;
      const commitTheme = () => {
        themeRef.current = next;
        localStorage.setItem("jelyos_theme_v1", next);
        root.dataset.theme = next;
        setTheme(next);
      };

      if (themeRef.current === next) {
        commitTheme();
        return;
      }

      const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      if (prefersReducedMotion) {
        commitTheme();
        return;
      }

      const doc = document as DocumentWithViewTransition;

      // Graceful smooth color fallback if browser doesn't support View Transitions API
      if (typeof doc.startViewTransition !== "function") {
        if (fallbackThemeTimerRef.current !== null) {
          window.clearTimeout(fallbackThemeTimerRef.current);
        }
        root.classList.add("theme-fallback-transition");
        commitTheme();
        fallbackThemeTimerRef.current = window.setTimeout(() => {
          root.classList.remove("theme-fallback-transition");
          fallbackThemeTimerRef.current = null;
        }, 360);
        return;
      }

      const { x, y } = resolveThemeOrigin(origin);
      const endRadius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y)
      );

      activeThemeTransitionIdRef.current += 1;
      const transitionId = activeThemeTransitionIdRef.current;

      if (fallbackThemeTimerRef.current !== null) {
        window.clearTimeout(fallbackThemeTimerRef.current);
        fallbackThemeTimerRef.current = null;
      }
      root.classList.remove("theme-fallback-transition");

      // Disable CSS * transitions BEFORE capturing old/new snapshots so colors never bleed
      root.classList.add("theme-view-transitioning");

      const transition = doc.startViewTransition(() => {
        themeRef.current = next;
        localStorage.setItem("jelyos_theme_v1", next);
        root.dataset.theme = next;
        flushSync(() => {
          setTheme(next);
        });
      });

      transition.ready
        .then(() => {
          root.animate(
            {
              clipPath: [
                `circle(0px at ${x}px ${y}px)`,
                `circle(${endRadius}px at ${x}px ${y}px)`,
              ],
            },
            {
              duration: 500,
              easing: "cubic-bezier(0.22, 1, 0.36, 1)",
              pseudoElement: "::view-transition-new(root)",
            }
          );
        })
        .catch(() => {
          // Safely ignore abort if interrupted by another rapid click
        });

      transition.finished
        .catch(() => {})
        .finally(() => {
          if (activeThemeTransitionIdRef.current === transitionId) {
            root.classList.remove("theme-view-transitioning");
          }
        });
    },
    []
  );

  const setThemeMode = useCallback(
    (mode: "dark" | "light", origin?: ThemeTransitionOrigin) => {
      applyThemeWithCircularTransition(mode, origin);
    },
    [applyThemeWithCircularTransition]
  );

  const toggleTheme = useCallback(
    (origin?: ThemeTransitionOrigin) => {
      const next = themeRef.current === "dark" ? "light" : "dark";
      applyThemeWithCircularTransition(next, origin);
    },
    [applyThemeWithCircularTransition]
  );

  const dismissThemeAutoNotice = useCallback(() => {
    setThemeAutoNotice(null);
    if (typeof window !== "undefined") {
      sessionStorage.setItem("jelyos_theme_notice_seen", "1");
    }
  }, []);

  const toggle3D = useCallback(() => {
    setIs3DEnabled((prev) => !prev);
  }, []);

  const toggleModelMaterialMode = useCallback(() => {
    setModelMaterialMode((prev) =>
      prev === "stage-tan" ? "obsidian-marble" : "stage-tan"
    );
  }, []);

  const navigateSupplementTarget = useCallback(
    (target: "store" | "section") => {
      if (target === "store") {
        router.push("/store");
      } else {
        const el = document.getElementById("supplements");
        if (el) {
          el.scrollIntoView({ behavior: "smooth" });
        } else {
          router.push("/#supplements");
        }
      }
    },
    [router]
  );

  // Sleek 0.55s Monochrome Editorial transition timers
  useEffect(() => {
    if (!supplementTransition.active || !supplementTransition.target) return;
    const target = supplementTransition.target;

    const splitTimer = setTimeout(() => {
      setSupplementTransition((prev) =>
        prev.active ? { ...prev, phase: "split" } : prev
      );
      navigateSupplementTarget(target);
    }, 220);

    const endTimer = setTimeout(() => {
      setSupplementTransition({
        active: false,
        target: null,
        phase: "fly",
        originX: 0.5,
        originY: 0.08,
      });
    }, 560);

    return () => {
      clearTimeout(splitTimer);
      clearTimeout(endTimer);
    };
  }, [supplementTransition.active, supplementTransition.target, navigateSupplementTarget]);

  const triggerSupplementTransition = useCallback(
    (target: "store" | "section", originEl?: HTMLElement | null) => {
      if (!is3DEnabled) {
        navigateSupplementTarget(target);
        return;
      }

      if (target === "store") {
        router.prefetch("/store");
      }

      let originX = 0.5;
      let originY = 0.08;
      if (originEl && typeof window !== "undefined") {
        const rect = originEl.getBoundingClientRect();
        originX = (rect.left + rect.width / 2) / Math.max(window.innerWidth, 1);
        originY = (rect.top + rect.height / 2) / Math.max(window.innerHeight, 1);
      }

      setSupplementTransition({
        active: true,
        target,
        phase: "fly",
        originX,
        originY,
      });
    },
    [is3DEnabled, navigateSupplementTarget, router]
  );

  const skipSupplementTransition = useCallback(() => {
    const target = supplementTransition.target;
    setSupplementTransition({
      active: false,
      target: null,
      phase: "fly",
      originX: 0.5,
      originY: 0.08,
    });
    if (target) {
      navigateSupplementTarget(target);
    }
  }, [supplementTransition.target, navigateSupplementTarget]);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = setTimeout(() => setToastMessage(null), 3200);
    return () => clearTimeout(timer);
  }, [toastMessage]);

  const refreshUser = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (res.ok) {
        const json = await res.json();
        setUser(json?.data?.user ?? null);
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  // Hydrate cart from localStorage
  useEffect(() => {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setCart(parsed);
        }
      }
    } catch {
      // Ignore corrupted localStorage
    } finally {
      setCartHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!cartHydrated) return;
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart, cartHydrated]);

  const logout = useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    showToast("Đã đăng xuất khỏi tài khoản.");
  }, [showToast]);

  const addToCart = useCallback(
    (item: Omit<CartItem, "quantity">, qty = 1) => {
      setCart((prev) => {
        const idx = prev.findIndex((c) => c.variantId === item.variantId);
        if (idx >= 0) {
          const existing = prev[idx];
          const nextQty = Math.min(item.stock, existing.quantity + qty);
          const updated = [...prev];
          updated[idx] = { ...existing, quantity: nextQty };
          return updated;
        }
        return [
          ...prev,
          { ...item, quantity: Math.min(item.stock, Math.max(1, qty)) },
        ];
      });
      showToast(`Đã thêm ${item.productName} vào giỏ hàng.`);
    },
    [showToast]
  );

  const updateCartQuantity = useCallback(
    (variantId: string, quantity: number) => {
      setCart((prev) =>
        prev
          .map((item) => {
            if (item.variantId !== variantId) return item;
            if (quantity <= 0) return null;
            return { ...item, quantity: Math.min(item.stock, quantity) };
          })
          .filter((item): item is CartItem => item !== null)
      );
    },
    []
  );

  const removeFromCart = useCallback((variantId: string) => {
    setCart((prev) => prev.filter((item) => item.variantId !== variantId));
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const totalQuantity = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const subtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    [cart]
  );

  const openAuthModal = useCallback((tab: "login" | "register") => {
    setAuthModalTab(tab);
  }, []);

  const closeAuthModal = useCallback(() => {
    setAuthModalTab(null);
  }, []);

  const openCoachingModal = useCallback(
    (pkg?: CoachingPackageDTO | null) => {
      if (pkg) {
        setSelectedCoachingPkg(pkg);
      } else if (coachingPackages.length > 0) {
        const highlighted =
          coachingPackages.find((p) => p.isHighlighted) ?? coachingPackages[0];
        setSelectedCoachingPkg(highlighted);
      }
    },
    [coachingPackages]
  );

  const closeCoachingModal = useCallback(() => {
    setSelectedCoachingPkg(null);
  }, []);

  return (
    <AppContext.Provider
      value={{
        user,
        authLoading,
        setUser,
        logout,
        refreshUser,
        cart,
        totalQuantity,
        subtotal,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        isCartOpen,
        setCartOpen,
        authModalTab,
        openAuthModal,
        closeAuthModal,
        selectedCoachingPkg,
        coachingPackages,
        setCoachingPackages,
        openCoachingModal,
        closeCoachingModal,
        isTdeeOpen,
        setTdeeOpen,
        isChatOpen,
        setChatOpen,
        is3DEnabled,
        toggle3D,
        modelMaterialMode,
        toggleModelMaterialMode,
        theme,
        setThemeMode,
        toggleTheme,
        themeAutoNotice,
        dismissThemeAutoNotice,
        supplementTransition,
        triggerSupplementTransition,
        skipSupplementTransition,
        toastMessage,
        showToast,
      }}
    >
      {children}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className={`fixed bottom-5 ${
            isCartOpen ? "left-5" : "right-5"
          } z-[70] flex items-center gap-3 rounded-full border border-white/15 bg-[#141615]/95 px-5 py-3 text-sm font-medium text-white shadow-2xl backdrop-blur-md transition-all duration-200`}
        >
          <span className="h-2 w-2 rounded-full bg-white" />
          <span>{toastMessage}</span>
        </div>
      )}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useApp must be used inside AppProvider");
  }
  return ctx;
}
