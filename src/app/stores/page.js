"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { MapPin, Store, ArrowUpRight } from "lucide-react";

export default function StoresPage() {
  const [stores, setStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    apiFetch("/api/stores/")
      .then((response) => {
        if (active) setStores(response.data || []);
      })
      .catch((err) => {
        if (active) setError(err.data?.message || "Stores couldn't be loaded.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="gb-stores-page">
      <header className="gb-stores-page__hero">
        <div className="gb-container">
          <p className="gb-eyebrow">Grown and stocked nearby</p>
          <h1>Good food has good neighbors.</h1>
          <p>Get to know the independent grocers who fill your basket with care.</p>
        </div>
      </header>
      <main className="gb-container gb-stores-page__main">
        <div className="gb-stores-page__heading">
          <div>
            <h2>Stores around the neighborhood</h2>
            <p>Choose a store to see what’s fresh today.</p>
          </div>
          <Link href="/shop" className="gb-text-link">Browse all groceries</Link>
        </div>
        {error ? (
          <div className="gb-state gb-state--error" role="alert">
            <h3>Stores aren’t available right now</h3>
            <p>{error}</p>
          </div>
        ) : loading ? (
          <div className="gb-store-grid" aria-label="Loading stores">
            {Array.from({ length: 3 }, (_, index) => <div className="gb-store-skeleton" key={index} />)}
          </div>
        ) : stores.length ? (
          <div className="gb-store-grid">
            {stores.map((store, index) => (
              <article className={`gb-store-card gb-store-card--${index % 3}`} key={store._id}>
                <div className="gb-store-card__mark"><Store size={26} /></div>
                <div className="gb-store-card__body">
                  <h3>{store.name}</h3>
                  <p>{store.description || "A neighborhood store, ready to fill your basket."}</p>
                  <span><MapPin size={15} /> {store.city}</span>
                  <Link href={`/shop?storeId=${store._id}`}>
                    Shop this store <ArrowUpRight size={16} />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="gb-state">
            <Store size={30} />
            <h3>Local stores are joining GreenBasket</h3>
            <p>Check back soon to shop groceries from your neighborhood.</p>
          </div>
        )}
      </main>
    </div>
  );
}
