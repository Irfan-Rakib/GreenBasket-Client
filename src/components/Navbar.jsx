"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import UserAvatar from "@/components/UserAvatar";
import {
  Menu,
  X,
  ShoppingCart,
  User,
  LogOut,
  Home,
  Search,
  Package,
  Bell,
  ChevronDown,
  LogIn,
  UserPlus,
  Bot,
  ShoppingBasket,
  Store,
} from "lucide-react";

const navLinks = [
  { name: "Home", href: "/" },
  { name: "Shop", href: "/shop" },
  { name: "Stores", href: "/stores", icon: Store },
  { name: "Shopping assistant", href: "/ai-assistant", icon: Bot },
];

export default function Navbar() {
  const { user, loading, logout, refreshUser } = useAuth();
  const { cart } = useCart();
  const router = useRouter();
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const dropdownRef = useRef(null);

  useEffect(() => {
    const refreshOnFocus = () => {
      if (document.visibilityState === "visible") void refreshUser();
    };
    window.addEventListener("focus", refreshOnFocus);
    return () => window.removeEventListener("focus", refreshOnFocus);
  }, [refreshUser]);

  useEffect(() => {
    const handleOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setMenuOpen(false);
      }
    };
    const handleEsc = (e) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, []);

  const isAuthenticated = Boolean(user);
  const isSeller = user?.role === "seller";
  const isApprovedSeller = isSeller && user?.sellerStatus === "approved";
  const isAdmin = user?.role === "admin";
  const hasSellerApplication = ["pending", "rejected"].includes(user?.sellerStatus);

  const handleSearch = (e) => {
    e.preventDefault();
    const query = searchQuery.trim();
    setMobileOpen(false);
    router.push(query ? `/shop?search=${encodeURIComponent(query)}` : "/shop");
  };

  const handleLogout = async () => {
    setMenuOpen(false);
    setMobileOpen(false);
    await logout();
    router.push("/");
  };

  const dashboardLink = isAdmin
    ? "/dashboard/admin"
    : isSeller
      ? "/dashboard/seller"
      : "/dashboard/user";
  const dashboardLabel = isAdmin
    ? "Admin dashboard"
    : isSeller
      ? "Store dashboard"
      : "My dashboard";

  const dropdownLinks = [
    { href: dashboardLink, label: dashboardLabel, icon: Home },
    ...(isApprovedSeller ? [{ href: "/dashboard/seller/listings", label: "My products", icon: Package }] : []),
    ...(isApprovedSeller ? [{ href: "/dashboard/seller/sales", label: "Store orders", icon: ShoppingCart }] : []),
    ...(isApprovedSeller ? [{ href: "/dashboard/seller/store", label: "Store profile", icon: Store }] : []),
    ...(isAdmin ? [{ href: "/dashboard/admin/stores", label: "Manage stores", icon: Store }] : []),
    { href: "/dashboard/user/orders", label: "My orders", icon: ShoppingCart },
    { href: "/dashboard/user/profile", label: "Profile settings", icon: User },
    { href: "/notifications", label: "Notifications", icon: Bell },
  ];

  return (
    <header className="sticky top-0 z-50 border-b border-[#dce6de] bg-white/95 backdrop-blur-md">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-4 px-4 py-3 lg:px-8">
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          <div className="w-9 h-9 rounded-lg bg-[#14532d] flex items-center justify-center text-white">
            <ShoppingBasket className="w-5 h-5" />
          </div>
          <span className="font-bold text-lg tracking-tight text-[#112118]">
            GreenBasket
          </span>
        </Link>

        <nav className="hidden lg:flex items-center gap-1" aria-label="Primary">
          {navLinks.map((link) => {
            const active = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={`whitespace-nowrap px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-1.5 ${
                  active
                    ? "bg-[#ebf5ee] text-[#14532d]"
                    : "text-[#52645a] hover:text-[#112118] hover:bg-[#f2f6f3]"
                }`}
              >
                {link.icon && <link.icon className="w-3.5 h-3.5" />}
                {link.name}
              </Link>
            );
          })}
        </nav>

        <form onSubmit={handleSearch} className="hidden xl:flex items-center flex-1 max-w-xs">
          <div className="relative w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#52645a]" />
            <input
              type="text"
              aria-label="Search products"
              placeholder="Find something fresh..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-sm bg-[#f7f9f7] border border-[#dce6de] rounded-lg text-[#112118] placeholder:text-[#6f8277] focus:bg-white focus:border-[#15803d] focus:ring-2 focus:ring-[#15803d]/15 outline-none transition-colors"
            />
          </div>
        </form>

        <div className="flex items-center gap-2">
          <Link
            href="/cart"
            aria-label={`Shopping cart with ${cart.itemCount} items`}
            className="relative flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-[#173b2b] hover:bg-[#eff4e9]"
          >
            <ShoppingCart className="h-5 w-5" />
            <span className="hidden xl:inline">Cart</span>
            <span className="min-w-5 h-5 rounded-full bg-[#c9df58] px-1 text-center text-xs leading-5 text-[#173b2b]">
              {cart.itemCount}
            </span>
          </Link>
          {loading ? (
            <div className="hidden sm:block w-28 h-9 rounded-lg bg-[#ebf5ee] animate-pulse" />
          ) : !isAuthenticated ? (
            <div className="hidden sm:flex items-center gap-2">
              <Link
                href="/login"
                className="whitespace-nowrap px-3.5 py-2 text-sm font-medium text-[#112118] hover:bg-[#f2f6f3] rounded-lg transition-colors"
              >
                Log in
              </Link>
              <Link
                href="/register"
                className="whitespace-nowrap px-4 py-2 text-sm font-semibold text-white bg-[#14532d] hover:bg-[#166534] rounded-lg transition-colors"
              >
                Sign up
              </Link>
            </div>
          ) : (
            <div className="relative hidden sm:block" ref={dropdownRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((prev) => !prev)}
                aria-expanded={menuOpen}
                className="flex items-center gap-2 px-3 py-2 rounded-lg border border-[#dce6de] bg-white hover:bg-[#f7f9f7] text-[#112118] text-sm font-medium transition-colors"
              >
                <UserAvatar image={user.profileImage} name={user.name} size={28} className="text-xs" />
                <span className="max-w-[120px] truncate">{user.name}</span>
                <ChevronDown className={`w-4 h-4 text-[#52645a] transition-transform ${menuOpen ? "rotate-180" : ""}`} />
              </button>

              {menuOpen && (
                <div className="absolute right-0 mt-2 w-56 bg-white border border-[#dce6de] rounded-xl shadow-lg py-1.5 z-50">
                  <div className="px-3.5 py-2 border-b border-[#edf2ee]">
                    <p className="text-sm font-semibold text-[#112118] truncate">{user.name}</p>
                    <p className="text-xs text-[#52645a] truncate">{user.email}</p>
                  </div>
                  <div className="py-1">
                    {dropdownLinks.map((link) => (
                      <Link
                        key={link.href}
                        href={link.href}
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 px-3.5 py-2 text-sm text-[#112118] hover:bg-[#f2f6f3] transition-colors"
                      >
                        <link.icon className="w-4 h-4 text-[#52645a]" />
                        {link.label}
                      </Link>
                    ))}
                    {hasSellerApplication && (
                      <Link
                        href={isSeller ? "/dashboard/seller" : "/dashboard/user/apply"}
                        onClick={() => setMenuOpen(false)}
                        className="block mx-2 my-1 px-2.5 py-1.5 rounded-md text-xs font-medium bg-amber-50 text-amber-800 border border-amber-200"
                      >
                        Manager application: {user.sellerStatus}
                      </Link>
                    )}
                  </div>
                  <div className="border-t border-[#edf2ee] pt-1">
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full text-left px-3.5 py-2 text-sm text-red-700 hover:bg-red-50 flex items-center gap-2.5 transition-colors"
                    >
                      <LogOut className="w-4 h-4" />
                      Log out
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          <button
            type="button"
            className="lg:hidden p-2 rounded-lg text-[#112118] hover:bg-[#f2f6f3]"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden border-t border-[#dce6de] bg-white px-4 py-4 space-y-3">
          <form onSubmit={handleSearch} className="flex items-center gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#52645a]" />
              <input
                type="text"
                placeholder="Find something fresh..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-sm bg-[#f7f9f7] border border-[#dce6de] rounded-lg focus:border-[#15803d] outline-none"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 bg-[#14532d] text-white text-sm font-medium rounded-lg"
            >
              Search
            </button>
          </form>

          <div className="space-y-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="block px-3 py-2 rounded-lg text-sm font-medium text-[#112118] hover:bg-[#f2f6f3]"
              >
                {link.name}
              </Link>
            ))}
          </div>

          <div className="pt-2 border-t border-[#edf2ee] space-y-1">
            {isAuthenticated ? (
              <>
                <div className="flex items-center gap-3 px-3 py-2">
                  <UserAvatar image={user.profileImage} name={user.name} size={40} />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#112118]">{user.name}</p>
                    <p className="truncate text-xs text-[#52645a]">{user.email}</p>
                  </div>
                </div>
                {dropdownLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-[#112118] hover:bg-[#f2f6f3]"
                  >
                    <link.icon className="w-4 h-4 text-[#52645a]" />
                    {link.label}
                  </Link>
                ))}
                {hasSellerApplication && (
                  <Link
                    href={isSeller ? "/dashboard/seller" : "/dashboard/user/apply"}
                    onClick={() => setMobileOpen(false)}
                    className="mx-3 block rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm font-medium text-amber-800"
                  >
                    Manager application: {user.sellerStatus}
                  </Link>
                )}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full text-left px-3 py-2 rounded-lg text-sm text-red-700 hover:bg-red-50 flex items-center gap-2"
                >
                  <LogOut className="w-4 h-4" />
                  Log out
                </button>
              </>
            ) : (
              <div className="grid grid-cols-2 gap-2 pt-1">
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg border border-[#dce6de] text-sm font-medium text-[#112118]"
                >
                  <LogIn className="w-4 h-4" />
                  Log in
                </Link>
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg bg-[#14532d] text-white text-sm font-semibold"
                >
                  <UserPlus className="w-4 h-4" />
                  Sign up
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
