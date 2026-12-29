"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { apiFetch } from "@/lib/api";
import ProductCard from "@/components/ProductCard";
import { Search, SlidersHorizontal, X } from "lucide-react";

function ShopContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const query = searchParams.get("search") || "";
  const categoryId = searchParams.get("categoryId") || "";
  const storeId = searchParams.get("storeId") || "";
  const minPrice = searchParams.get("minPrice") || "";
  const maxPrice = searchParams.get("maxPrice") || "";
  const discounted = searchParams.get("discounted") === "true";
  const availableOnly = searchParams.get("isAvailable") === "true";
  const sort = searchParams.get("sort") || "newest";
  const page = Math.max(1, Number(searchParams.get("page")) || 1);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [stores, setStores] = useState([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [loadedRequestKey, setLoadedRequestKey] = useState("");
  const [requestError, setRequestError] = useState({ key: "", message: "" });
  const [reload, setReload] = useState(0);

  const params = new URLSearchParams({
    page: String(page),
    limit: "12",
    sort,
  });
  if (query) params.set("search", query);
  if (categoryId) params.set("categoryId", categoryId);
  if (storeId) params.set("storeId", storeId);
  if (minPrice) params.set("minPrice", minPrice);
  if (maxPrice) params.set("maxPrice", maxPrice);
  if (discounted) params.set("discounted", "true");
  if (availableOnly) params.set("isAvailable", "true");
  const queryString = params.toString();
  const requestKey = `${queryString}:${reload}`;
  const loading = loadedRequestKey !== requestKey;
  const error = requestError.key === requestKey ? requestError.message : "";

  useEffect(() => {
    let active = true;
    Promise.all([
      apiFetch("/api/categories/"),
      apiFetch("/api/stores/"),
    ]).then(([categoryResponse, storeResponse]) => {
      if (!active) return;
      setCategories(categoryResponse.data || []);
      setStores(storeResponse.data || []);
    }).catch((err) => {
      if (active) console.error("Shop filters could not be loaded:", err);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    apiFetch(`/api/products?${queryString}`)
      .then((response) => {
        if (!active) return;
        setProducts(response.data?.listings || []);
        setTotal(response.data?.total || 0);
        setTotalPages(response.data?.totalPages || 1);
        setRequestError({ key: requestKey, message: "" });
        setLoadedRequestKey(requestKey);
      })
      .catch((err) => {
        if (!active) return;
        setRequestError({
          key: requestKey,
          message: err.data?.message || "Products couldn't be loaded. Check your connection and try again.",
        });
        setProducts([]);
        setTotal(0);
        setLoadedRequestKey(requestKey);
      });
    return () => {
      active = false;
    };
  }, [queryString, requestKey]);

  const updateFilters = (updates) => {
    const next = new URLSearchParams(searchParams.toString());
    Object.entries(updates).forEach(([key, value]) => {
      if (value === "" || value === false || value === null || value === undefined) next.delete(key);
      else next.set(key, String(value));
    });
    if (!Object.prototype.hasOwnProperty.call(updates, "page")) next.delete("page");
    router.push(next.toString() ? `/shop?${next.toString()}` : "/shop");
  };

  const submitSearch = (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    updateFilters({ search: String(formData.get("search") || "").trim() });
  };

  const clearFilters = () => {
    router.push("/shop");
  };

  const hasFilters = Boolean(query || categoryId || storeId || minPrice || maxPrice || discounted || availableOnly);

  return (
    <div className="gb-shop">
      <div className="gb-shop__intro">
        <div className="gb-container">
          <p className="gb-eyebrow">From neighborhood stores</p>
          <div className="gb-shop__title-row">
            <div>
              <h1>The good stuff, close by.</h1>
              <p>Fresh picks and pantry staples, hand-stocked by local grocers.</p>
            </div>
            <Link href="/stores" className="gb-text-link">Meet the stores</Link>
          </div>
          <form onSubmit={submitSearch} role="search" className="gb-shop__search">
            <Search size={20} aria-hidden="true" />
            <label className="sr-only" htmlFor="shop-search">Search groceries</label>
            <input
              key={query}
              id="shop-search"
              type="search"
              name="search"
              defaultValue={query}
              placeholder="Search fruit, bread, coffee..."
            />
            <button type="submit">Search</button>
          </form>
        </div>
      </div>

      <div className="gb-container gb-shop__layout">
        <aside className="gb-shop__filters" aria-label="Product filters">
          <div className="gb-shop__filter-title">
            <SlidersHorizontal size={18} />
            <h2>Filter your shop</h2>
          </div>
          <label className="gb-field-label" htmlFor="shop-category">Aisle</label>
          <select id="shop-category" value={categoryId} onChange={(event) => updateFilters({ categoryId: event.target.value })}>
            <option value="">Every aisle</option>
            {categories.map((category) => <option key={category._id} value={category._id}>{category.name}</option>)}
          </select>
          <label className="gb-field-label" htmlFor="shop-store">Local store</label>
          <select id="shop-store" value={storeId} onChange={(event) => updateFilters({ storeId: event.target.value })}>
            <option value="">All stores</option>
            {stores.map((store) => <option key={store._id} value={store._id}>{store.name}</option>)}
          </select>
          <div className="gb-shop__price-filter">
            <span className="gb-field-label">Price range</span>
            <div>
              <label className="sr-only" htmlFor="shop-min-price">Minimum price</label>
              <input id="shop-min-price" type="number" min="0" step="0.01" value={minPrice} placeholder="Min ৳" onChange={(event) => updateFilters({ minPrice: event.target.value })} />
              <label className="sr-only" htmlFor="shop-max-price">Maximum price</label>
              <input id="shop-max-price" type="number" min="0" step="0.01" value={maxPrice} placeholder="Max ৳" onChange={(event) => updateFilters({ maxPrice: event.target.value })} />
            </div>
          </div>
          <label className="gb-shop__check">
            <input type="checkbox" checked={discounted} onChange={(event) => updateFilters({ discounted: event.target.checked })} />
            <span>On sale</span>
          </label>
          <label className="gb-shop__check">
            <input type="checkbox" checked={availableOnly} onChange={(event) => updateFilters({ isAvailable: event.target.checked })} />
            <span>In stock only</span>
          </label>
          {hasFilters && (
            <button type="button" className="gb-shop__clear" onClick={clearFilters}>
              <X size={15} /> Clear filters
            </button>
          )}
        </aside>

        <section className="gb-shop__results" aria-labelledby="shop-results-title">
          <div className="gb-shop__results-head">
            <div>
              <h2 id="shop-results-title">{query ? `Results for “${query}”` : "Everything fresh"}</h2>
              <p>{total} {total === 1 ? "product" : "products"} to choose from</p>
            </div>
            <label className="gb-shop__sort">
              <span>Sort by</span>
              <select value={sort} onChange={(event) => updateFilters({ sort: event.target.value })}>
                <option value="newest">Just added</option>
                <option value="price-asc">Price: low to high</option>
                <option value="price-desc">Price: high to low</option>
                <option value="views">Most popular</option>
              </select>
            </label>
          </div>

          {error ? (
            <div className="gb-state gb-state--error" role="alert">
              <h3>We couldn’t load the shop</h3>
              <p>{error}</p>
              <button type="button" onClick={() => setReload((value) => value + 1)}>Try again</button>
            </div>
          ) : loading ? (
            <div className="gb-product-grid" aria-label="Loading products">
              {Array.from({ length: 8 }, (_, index) => <div className="gb-product-skeleton" key={index} />)}
            </div>
          ) : products.length ? (
            <div className="gb-product-grid">
              {products.map((product) => <ProductCard key={product._id} product={product} />)}
            </div>
          ) : (
            <div className="gb-state">
              <span aria-hidden="true">🥬</span>
              <h3>No groceries match those filters</h3>
              <p>Try another search or clear a filter to see more from local stores.</p>
              <button type="button" onClick={clearFilters}>Show all groceries</button>
            </div>
          )}

          {!error && !loading && totalPages > 1 && (
            <nav className="gb-pagination" aria-label="Shop pages">
              <button type="button" disabled={page <= 1} onClick={() => updateFilters({ page: page - 1 })}>Previous</button>
              <span>Page {page} of {totalPages}</span>
              <button type="button" disabled={page >= totalPages} onClick={() => updateFilters({ page: page + 1 })}>Next</button>
            </nav>
          )}
        </section>
      </div>
    </div>
  );
}

export default function ShopPage() {
  return (
    <Suspense fallback={<div className="gb-container gb-page-loading">Loading the shop…</div>}>
      <ShopContent />
    </Suspense>
  );
}
