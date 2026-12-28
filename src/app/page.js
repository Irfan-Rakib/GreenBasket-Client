"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  Apple,
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Beef,
  Carrot,
  Coffee,
  Croissant,
  Egg,
  Leaf,
  Milk,
  ShieldCheck,
  ShoppingBasket,
  Store,
  Truck,
} from "lucide-react";
import { apiFetch } from "@/lib/api";
import ProductCard from "@/components/ProductCard";

const slides = [
  {
    title: "A little closer to the source.",
    detail: "Fresh fruit and vegetables from the people who know them best.",
    action: "Shop fresh produce",
    href: "/shop",
    image: "https://images.unsplash.com/photo-1518843875459-f738682238a6?auto=format&fit=crop&w=1500&q=85",
    position: "center 48%",
    tone: "gb-hero-slide--green",
  },
  {
    title: "Good mornings start local.",
    detail: "Bread, eggs, dairy and all the small things that make breakfast.",
    action: "Fill your morning basket",
    href: "/shop",
    image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=1500&q=85",
    position: "center 58%",
    tone: "gb-hero-slide--gold",
  },
  {
    title: "Your neighborhood, in season.",
    detail: "Meet the independent grocers stocking your table with care.",
    action: "Meet local stores",
    href: "/stores",
    image: "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1500&q=85",
    position: "center 35%",
    tone: "gb-hero-slide--lime",
  },
];

const categoryIcons = {
  "fresh produce": Carrot,
  "dairy & eggs": Milk,
  "meat & seafood": Beef,
  bakery: Croissant,
  pantry: Egg,
  drinks: Coffee,
  household: Leaf,
};

export default function Home() {
  const [slideIndex, setSlideIndex] = useState(0);
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [offers, setOffers] = useState([]);
  const [storeCount, setStoreCount] = useState(0);
  const [loadError, setLoadError] = useState("");
  const [reload, setReload] = useState(0);
  const reduceMotion = useReducedMotion();
  const slide = slides[slideIndex];

  useEffect(() => {
    if (reduceMotion) return undefined;
    const timer = window.setInterval(() => setSlideIndex((current) => (current + 1) % slides.length), 7000);
    return () => window.clearInterval(timer);
  }, [reduceMotion]);

  useEffect(() => {
    let active = true;
    Promise.all([
      apiFetch("/api/categories/"),
      apiFetch("/api/products?limit=4&sort=views"),
      apiFetch("/api/products?discounted=true&limit=4"),
      apiFetch("/api/stores/"),
    ]).then(([categoryResponse, productResponse, offerResponse, storeResponse]) => {
      if (!active) return;
      setCategories(categoryResponse.data || []);
      setProducts(productResponse.data?.listings || []);
      setOffers(offerResponse.data?.listings || []);
      setStoreCount(storeResponse.data?.length || 0);
      setLoadError("");
    }).catch((err) => {
      if (active) setLoadError(err.data?.message || "Some shop details are unavailable right now.");
    });
    return () => {
      active = false;
    };
  }, [reload]);

  const moveSlide = (direction) => {
    setSlideIndex((current) => (current + direction + slides.length) % slides.length);
  };

  const categoryHref = (category) => `/shop?categoryId=${encodeURIComponent(category._id)}`;
  const freshCategory = categories.find((category) => category.name.toLowerCase() === "fresh produce");
  const heroHref = slideIndex === 0 && freshCategory ? categoryHref(freshCategory) : slide.href;

  return (
    <div className="gb-home">
      <section className="gb-hero" aria-label="GreenBasket seasonal highlights">
        <div className="gb-container gb-hero__grid">
          <div className="gb-hero__copy">
            <p className="gb-eyebrow"><span /> The neighborhood grocery</p>
            <AnimatePresence mode="wait">
              <motion.div
                key={slideIndex}
                initial={reduceMotion ? false : { opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={reduceMotion ? undefined : { opacity: 0, y: -8 }}
                transition={{ duration: 0.28 }}
              >
                <h1>{slide.title}</h1>
                <p className="gb-hero__description">{slide.detail}</p>
              </motion.div>
            </AnimatePresence>
            <form className="gb-home-search" role="search" action="/shop">
              <label className="sr-only" htmlFor="home-search">Search groceries</label>
              <ShoppingBasket size={20} aria-hidden="true" />
              <input id="home-search" type="search" name="search" placeholder="What would you like today?" />
              <button type="submit">Find it</button>
            </form>
            <div className="gb-hero__actions">
              <Link href={heroHref} className="gb-button gb-button--primary">
                {slide.action}<ArrowRight size={17} />
              </Link>
              <Link href="/stores" className="gb-button gb-button--plain">Browse local stores</Link>
            </div>
            <div className="gb-hero__trust">
              <span><ShieldCheck size={16} /> Store-checked and local</span>
              <span><Truck size={16} /> Delivered to your door</span>
            </div>
          </div>

          <div className={`gb-hero-slide ${slide.tone}`}>
            <AnimatePresence mode="wait">
              <motion.div
                key={slideIndex}
                className="gb-hero-slide__image"
                style={{ backgroundImage: `url("${slide.image}")`, backgroundPosition: slide.position }}
                initial={reduceMotion ? false : { opacity: 0, scale: 1.025 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={reduceMotion ? undefined : { opacity: 0 }}
                transition={{ duration: 0.4 }}
                role="img"
                aria-label={slide.detail}
              />
            </AnimatePresence>
            <div className="gb-hero-slide__note">
              <span>Good food, good neighbors</span>
              <strong>{storeCount} {storeCount === 1 ? "local store" : "local stores"}</strong>
            </div>
            <div className="gb-hero-slide__controls">
              <button type="button" aria-label="Previous highlight" onClick={() => moveSlide(-1)}><ArrowLeft size={18} /></button>
              <div aria-label={`Slide ${slideIndex + 1} of ${slides.length}`}>
                {slides.map((item, index) => (
                  <button
                    type="button"
                    key={item.title}
                    aria-label={`Show highlight ${index + 1}`}
                    aria-current={index === slideIndex ? "true" : undefined}
                    onClick={() => setSlideIndex(index)}
                  />
                ))}
              </div>
              <button type="button" aria-label="Next highlight" onClick={() => moveSlide(1)}><ArrowRight size={18} /></button>
            </div>
          </div>
        </div>
      </section>

      <section className="gb-promise" aria-label="How GreenBasket works">
        <div className="gb-container gb-promise__items">
          <span><Leaf size={18} /> Hand-picked by neighborhood grocers</span>
          <span><Truck size={18} /> One simple, reliable delivery</span>
          <span><ShieldCheck size={18} /> Pay online or at your door</span>
        </div>
      </section>

      <section className="gb-section gb-aisles">
        <div className="gb-container">
          <div className="gb-section-heading">
            <div>
              <p className="gb-eyebrow">Shop by aisle</p>
              <h2>What sounds good?</h2>
              <p>Start with a favorite, then see what’s in season.</p>
            </div>
            <Link href="/shop" className="gb-text-link">See everything <ArrowUpRight size={17} /></Link>
          </div>
          {categories.length ? (
            <div className="gb-aisle-grid">
              {categories.slice(0, 7).map((category, index) => {
                const Icon = categoryIcons[category.name.toLowerCase()] || Apple;
                return (
                  <Link key={category._id} href={categoryHref(category)} className={`gb-aisle gb-aisle--${index % 4}`}>
                    <span><Icon size={24} /></span>
                    <strong>{category.name}</strong>
                    <ArrowUpRight size={16} />
                  </Link>
                );
              })}
            </div>
          ) : (
            <div className="gb-inline-state">{loadError || "Aisles are being stocked. Check back soon."}</div>
          )}
        </div>
      </section>

      <section className="gb-section gb-picks">
        <div className="gb-container">
          <div className="gb-section-heading">
            <div>
              <p className="gb-eyebrow">Good things, picked nearby</p>
              <h2>Popular in the neighborhood</h2>
              <p>Products people are adding to their baskets.</p>
            </div>
            <Link href="/shop" className="gb-text-link">Shop all groceries <ArrowUpRight size={17} /></Link>
          </div>
          {products.length ? (
            <div className="gb-product-grid">
              {products.slice(0, 4).map((product) => <ProductCard key={product._id} product={product} />)}
            </div>
          ) : (
            <div className="gb-state gb-state--compact">
              <span aria-hidden="true">🥕</span>
              <div>
                <h3>{loadError ? "Products aren’t available right now" : "The shelves are being stocked"}</h3>
                <p>{loadError || "Local stores are adding their first fresh picks."}</p>
              </div>
              {loadError ? (
                <button type="button" onClick={() => setReload((value) => value + 1)}>Try again</button>
              ) : (
                <Link href="/stores">Meet our stores</Link>
              )}
            </div>
          )}
        </div>
      </section>

      {offers.length > 0 && (
        <section className="gb-section gb-offers">
          <div className="gb-container">
            <div className="gb-offers__heading">
              <div>
                <p className="gb-eyebrow">A little more for less</p>
                <h2>Good week for a good deal.</h2>
              </div>
              <Link href="/shop?discounted=true" className="gb-button gb-button--light">See all offers <ArrowRight size={17} /></Link>
            </div>
            <div className="gb-product-grid">
              {offers.slice(0, 4).map((product) => <ProductCard key={product._id} product={product} />)}
            </div>
          </div>
        </section>
      )}

      <section className="gb-local">
        <div className="gb-container gb-local__inner">
          <div className="gb-local__mark"><Store size={29} /></div>
          <div>
            <p className="gb-eyebrow">For the local grocer</p>
            <h2>Your shelves belong in the neighborhood.</h2>
            <p>Bring your store online, reach nearby customers and keep your business close to home.</p>
          </div>
          <Link href="/become-seller" className="gb-button gb-button--lime">Apply to manage a store <ArrowRight size={17} /></Link>
        </div>
      </section>
    </div>
  );
}
