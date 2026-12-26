import { useMemo, useState } from 'react';

export default function Catalog({ products, restaurants, loading, onAddToCart }) {
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');

  const categories = useMemo(() => {
    const unique = Array.from(new Set(products.map((p) => p.category).filter(Boolean)));
    return ['All', ...unique];
  }, [products]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      const matchesCat = activeCategory === 'All' || p.category === activeCategory;
      const matchesSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [products, search, activeCategory]);

  const filteredRestaurants = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return restaurants;
    return restaurants.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        r.cuisine.toLowerCase().includes(q) ||
        r.menu_items.some((m) => m.name.toLowerCase().includes(q))
    );
  }, [restaurants, search]);

  return (
    <div>
      <section className="hero">
        <h1>Everyday Products &amp; Fresh Restaurant Meals</h1>
        <p>
          Browse curated store products and local restaurant menus in one place. Add everything to a single cart and pay easily with Cash on Delivery.
        </p>
        <div className="search-bar">
          <input
            type="text"
            placeholder="Search products, restaurants, or dishes..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          {search && (
            <button className="btn btn-secondary btn-sm" onClick={() => setSearch('')}>
              Clear
            </button>
          )}
        </div>
      </section>

      <div className="section-header">
        <h2>Featured Products</h2>
        <div className="filter-pills">
          {categories.map((cat) => (
            <button
              key={cat}
              className={`pill ${activeCategory === cat ? 'active' : ''}`}
              onClick={() => setActiveCategory(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="empty-state">Loading catalog...</div>
      ) : filteredProducts.length === 0 ? (
        <div className="empty-state" style={{ marginBottom: '2.5rem' }}>
          No products match your filter.
        </div>
      ) : (
        <div className="product-grid">
          {filteredProducts.map((p) => (
            <article key={p.id} className="card">
              {p.image_url ? (
                <img src={p.image_url} alt={p.name} className="card-img" loading="lazy" />
              ) : (
                <div className="card-img-placeholder">{p.category}</div>
              )}
              <div className="card-body">
                <span className="tag">{p.category}</span>
                <h3 className="card-title">{p.name}</h3>
                <p className="card-desc">{p.description || 'Quality product delivered to your doorstep.'}</p>
                <div className="card-meta">
                  <span className="price">₹{Number(p.price).toFixed(2)}</span>
                  <span style={{ fontSize: '0.8rem', color: p.stock > 0 ? 'var(--success)' : 'var(--danger)', fontWeight: 600 }}>
                    {p.stock > 0 ? `${p.stock} in stock` : 'Out of stock'}
                  </span>
                </div>
                <button
                  className="btn btn-primary btn-block"
                  style={{ marginTop: '0.6rem' }}
                  disabled={p.stock <= 0}
                  onClick={() =>
                    onAddToCart({
                      key: `p-${p.id}`,
                      item_type: 'product',
                      item_name: p.name,
                      price: Number(p.price),
                    })
                  }
                >
                  {p.stock > 0 ? 'Add to Cart' : 'Unavailable'}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      <div className="section-header">
        <h2>Restaurants &amp; Menus</h2>
      </div>

      {filteredRestaurants.length === 0 ? (
        <div className="empty-state">No restaurants match your search.</div>
      ) : (
        filteredRestaurants.map((r) => (
          <section key={r.id} className="restaurant-card">
            <div className="restaurant-header">
              {r.image_url && (
                <img src={r.image_url} alt={r.name} className="restaurant-thumb" loading="lazy" />
              )}
              <div className="restaurant-info">
                <h3>{r.name}</h3>
                <p>
                  <strong>{r.cuisine || 'Multi-cuisine'}</strong> &middot; ★ {r.rating || '4.5'} &middot;{' '}
                  {r.address}
                </p>
              </div>
            </div>

            <div className="menu-grid">
              {r.menu_items.filter((m) => m.is_available).length === 0 ? (
                <p style={{ color: 'var(--muted)', fontSize: '0.9rem' }}>No menu items available yet.</p>
              ) : (
                r.menu_items
                  .filter((m) => m.is_available)
                  .map((m) => (
                    <div key={m.id} className="menu-item-card">
                      <span className={`tag ${m.is_veg ? 'tag-veg' : 'tag-nonveg'}`}>
                        {m.is_veg ? 'Veg' : 'Non-Veg'}
                      </span>
                      <h4 className="card-title">{m.name}</h4>
                      <p className="card-desc">{m.description}</p>
                      <div className="card-meta">
                        <span className="price">₹{Number(m.price).toFixed(2)}</span>
                        <button
                          className="btn btn-primary btn-sm"
                          onClick={() =>
                            onAddToCart({
                              key: `m-${m.id}`,
                              item_type: 'menu',
                              item_name: `${m.name} (${r.name})`,
                              price: Number(m.price),
                            })
                          }
                        >
                          + Add
                        </button>
                      </div>
                    </div>
                  ))
              )}
            </div>
          </section>
        ))
      )}
    </div>
  );
}
