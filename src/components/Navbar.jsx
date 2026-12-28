"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import {
  Menu, X, ShoppingCart, User, LogOut, Home, Search, Layers, Building2,
  Shield, Package, MapPin, LogIn, UserPlus,
} from "lucide-react";
import { apiFetch } from "@/lib/api";

const NavLinks = [
  { name: "Home", href: "/" },
  { name: "Browse", href: "/browse" },
  { name: "Categories", href: "/categories" },
  { name: "About Us", href: "/about" },
  { name: "Contact", href: "/contact" },
];

export default function Navbar() {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [categories, setCategories] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    apiFetch("/api/categories/")
      .then((data) => setCategories(data.data || []))
      .catch(() => {});
  }, []);

  if (loading) return null;

  const isAuthenticated = !!user;
  const isSeller = user?.role === "seller";
  const isApprovedSeller = isSeller && user.sellerStatus === "approved";
  const isAdmin = user?.role === "admin";

  const handleSearch = (e) => {
    e.preventDefault();
    const query = searchQuery.trim();
    router.push(query ? `/browse?search=${encodeURIComponent(query)}` : "/browse");
  };

  const dashboardLink = isAdmin ? "/dashboard/admin" : isSeller ? "/dashboard/seller" : "/dashboard/user";
  const dashboardLabel = isAdmin ? "Admin Dashboard" : isSeller ? "Seller Dashboard" : "Buyer Dashboard";

  const dropdownLinks = [
    { href: dashboardLink, label: dashboardLabel, icon: Home },
    ...(isSeller ? [{ href: "/dashboard/seller/listings", label: "My Listings", icon: Package }] : []),
    { href: "/dashboard/user/orders", label: "My Orders", icon: ShoppingCart },
    { href: "/dashboard/user/profile", label: "Profile Settings", icon: User },
    { href: "/notifications", label: "Notifications", icon: MapPin },
  ];

  return (
    <nav className="sticky top-0 z-50 border-b bg-white/80 backdrop-blur-lg">
      <div className="flex items-center justify-between gap-4 px-4 py-3 lg:px-8 lg:py-4">
        <Link href="/" className="flex items-center gap-2 shrink-0">
          <div className="w-8 h-8 rounded-lg bg-green-600 flex items-center justify-center text-white font-bold">
            G
          </div>
          <span className="font-bold text-xl tracking-tight text-green-900">GreenBasket</span>
        </Link>

        <div className="hidden lg:flex items-center gap-6 text-sm font-medium">
          {NavLinks.map((link) => (
            <Link key={link.name} href={link.href} className="text-gray-600 hover:text-green-600 transition-colors">
              {link.name}
            </Link>
          ))}
          {categories.length > 0 && (
            <div className="relative group">
              <button className="text-gray-600 hover:text-green-600 flex items-center gap-1">
                Categories <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
              </button>
              <div className="absolute right-0 mt-2 w-48 bg-white border border-gray-200 rounded-lg shadow-lg py-2 hidden group-hover:block">
                {categories.map((cat) => (
                  <Link key={cat._id || cat.name} href={`/browse?categoryId=${cat._id}`} className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 hover:text-green-600">
                    {cat.name}
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>

        <form onSubmit={handleSearch} className="hidden md:flex items-center gap-2 flex-1 max-w-xs">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 outline-none"
            />
          </div>
        </form>

        <div className="flex items-center gap-3">
          <button className="lg:hidden text-gray-600" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Toggle menu">
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>

          {!isAuthenticated ? (
            <>
              <Link href="/login" className="hidden sm:block px-4 py-2 text-sm font-medium text-gray-600 hover:text-green-600">Login</Link>
              <Link href="/register" className="px-4 py-2 text-sm font-medium text-white bg-green-600 rounded-lg hover:bg-green-700 transition-colors">Register</Link>
            </>
          ) : (
            <div className="relative group">
              <button className="flex items-center gap-2 px-3 py-2 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 text-sm font-medium">
                <User className="w-4 h-4" /> {user.name}
                <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
              </button>
              <div className="absolute right-0 mt-2 w-56 bg-white border border-gray-200 rounded-lg shadow-lg py-2 hidden group-hover:block z-50">
                {dropdownLinks.map((link) => (
                  <Link key={link.href} href={link.href} className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
                    <link.icon className="w-4 h-4" /> {link.label}
                  </Link>
                ))}
                {!isApprovedSeller && isSeller && (
                  <Link href="/dashboard/user/apply" className="block px-4 py-2 text-sm text-yellow-700 hover:bg-yellow-50">
                    Seller Application Pending
                  </Link>
                )}
                <hr className="my-1" />
                <button onClick={logout} className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center gap-2">
                  <LogOut className="w-4 h-4" /> Logout
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {mobileOpen && (
        <div className="lg:hidden bg-white border-t absolute top-full left-0 right-0 z-50 py-4 max-h-[80vh] overflow-y-auto">
          <div className="px-4 space-y-3">
            <form onSubmit={handleSearch} className="flex items-center gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search products..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
                />
              </div>
              <button className="px-3 py-2 bg-green-600 text-white rounded-lg text-sm">Search</button>
            </form>
            {NavLinks.map((link) => (
              <Link key={link.name} href={link.href} onClick={() => setMobileOpen(false)} className="block px-3 py-2 text-gray-700 hover:bg-gray-100 rounded-lg">
                {link.name}
              </Link>
            ))}
            {categories.length > 0 && (
              <div className="px-3 py-2">
                <p className="text-xs font-bold text-gray-500 uppercase mb-2">Categories</p>
                <div className="flex flex-wrap gap-2">
                  {categories.map((cat) => (
                    <Link key={cat._id || cat.name} href={`/browse?categoryId=${cat._id}`} onClick={() => setMobileOpen(false)} className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded-full hover:bg-green-50 hover:text-green-700">
                      {cat.name}
                    </Link>
                  ))}
                </div>
              </div>
            )}
            {isAuthenticated ? (
              <>
                <Link href={dashboardLink} onClick={() => setMobileOpen(false)} className="block px-3 py-2 text-gray-700 hover:bg-gray-100 rounded-lg">{dashboardLabel}</Link>
                {isSeller && <Link href="/dashboard/seller/listings" onClick={() => setMobileOpen(false)} className="block px-3 py-2 text-gray-700 hover:bg-gray-100 rounded-lg">My Listings</Link>}
                <Link href="/dashboard/user/orders" onClick={() => setMobileOpen(false)} className="block px-3 py-2 text-gray-700 hover:bg-gray-100 rounded-lg">My Orders</Link>
                <Link href="/dashboard/user/profile" onClick={() => setMobileOpen(false)} className="block px-3 py-2 text-gray-700 hover:bg-gray-100 rounded-lg">Profile Settings</Link>
                <button onClick={() => { logout(); setMobileOpen(false); }} className="w-full text-left px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg">Logout</button>
              </>
            ) : (
              <>
                <Link href="/login" onClick={() => setMobileOpen(false)} className="flex items-center gap-2 px-3 py-2 text-gray-700 hover:bg-gray-100 rounded-lg"><LogIn className="w-4 h-4" /> Login</Link>
                <Link href="/register" onClick={() => setMobileOpen(false)} className="flex items-center gap-2 px-3 py-2 bg-green-600 text-white rounded-lg"><UserPlus className="w-4 h-4" /> Register</Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}