import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Search, MapPin, Filter, ShoppingCart } from "lucide-react";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import { productAPI, getImageUrl } from "../services/api";

const MarketplacePage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [showFilters, setShowFilters] = useState(false);

  const categories = [
    { label: "Légumes", value: "vegetables" },
    { label: "Fruits", value: "fruits" },
    { label: "Céréales", value: "grains" },
    { label: "Produits Laitiers", value: "dairy" },
    { label: "Herbes", value: "herbs" },
    { label: "Semences", value: "seeds" },
    { label: "Équipement", value: "equipment" },
  ];

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (category) params.category = category;
      if (minPrice) params.min_price = parseFloat(minPrice);
      if (maxPrice) params.max_price = parseFloat(maxPrice);
      const res = await productAPI.getAll(params);
      setProducts(res.data);
    } catch (err) {
      console.error("Failed to fetch products", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [category]);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchProducts();
  };

  return (
    <div className="min-h-screen bg-cream-50">
      <Navbar />
      <div className="pt-16">
        {/* Header */}
        <div className="bg-gradient-to-r from-primary-800 to-primary-900 py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h1 className="text-3xl lg:text-4xl font-bold text-white font-serif">
              Marketplace Agricole
            </h1>
            <p className="mt-3 text-primary-200 max-w-xl mx-auto">
              Produits frais directement des agriculteurs locaux à votre table.
            </p>
            {/* Search Bar */}
            <form onSubmit={handleSearch} className="mt-8 max-w-2xl mx-auto flex gap-3">
              <div className="flex-1 relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Rechercher des produits..."
                  className="w-full pl-12 pr-4 py-3.5 rounded-xl text-sm outline-none"
                />
              </div>
              <button type="submit" className="px-6 py-3.5 bg-white text-primary-800 rounded-xl text-sm font-semibold hover:bg-gray-100 transition">
                Rechercher
              </button>
              <button type="button" onClick={() => setShowFilters(!showFilters)} className="px-4 py-3.5 bg-white/20 text-white rounded-xl hover:bg-white/30 transition">
                <Filter className="h-5 w-5" />
              </button>
            </form>

            {/* Filters */}
            {showFilters && (
              <div className="mt-4 max-w-2xl mx-auto bg-white rounded-xl p-4 flex flex-wrap gap-3 items-center">
                <select value={category} onChange={(e) => setCategory(e.target.value)} className="px-3 py-2 rounded-lg border text-sm text-gray-700">
                  <option value="">Toutes les catégories</option>
                  {categories.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
                </select>
                <input type="number" placeholder="Prix min (DH)" value={minPrice} onChange={(e) => setMinPrice(e.target.value)} className="px-3 py-2 rounded-lg border text-sm w-28" />
                <input type="number" placeholder="Prix max (DH)" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} className="px-3 py-2 rounded-lg border text-sm w-28" />
                <button onClick={fetchProducts} className="px-4 py-2 bg-primary-800 text-white rounded-lg text-sm font-medium">
                  Appliquer
                </button>
                <button onClick={() => { setCategory(""); setMinPrice(""); setMaxPrice(""); setSearch(""); }} className="px-4 py-2 text-gray-600 text-sm">
                  Effacer
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Products Grid */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          {loading ? (
            <div className="flex items-center justify-center h-48">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-800" />
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-20">
              <ShoppingCart className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-500">Aucun produit trouvé</h3>
              <p className="text-sm text-gray-400 mt-1">Essayez de modifier votre recherche ou vos filtres</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {products.map((product) => (
                <Link
                  key={product.id}
                  to={`/marketplace/${product.id}`}
                  className="group bg-white rounded-2xl overflow-hidden border border-gray-100 hover:shadow-lg transition-shadow"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-gray-100">
                    {product.image_path ? (
                      <img src={getImageUrl(product.image_path)} alt={product.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-300">
                        <ShoppingCart className="h-12 w-12" />
                      </div>
                    )}
                  </div>
                  <div className="p-5">
                    {product.category && (
                      <span className="inline-block px-2.5 py-0.5 text-xs font-medium text-primary-800 bg-primary-50 rounded-full mb-2 capitalize">
                        {product.category}
                      </span>
                    )}
                    <h3 className="font-semibold text-gray-900 group-hover:text-primary-800 transition-colors">
                      {product.title}
                    </h3>
                    <p className="text-sm text-gray-500 mt-1 line-clamp-2">{product.description}</p>
                    <div className="mt-4 space-y-1">
                      <p className="text-lg font-bold text-primary-800">
                        {product.price?.toFixed(2)} DH{product.unit && <span className="text-xs text-gray-400 font-normal">/{product.unit}</span>}
                      </p>
                      {product.quantity != null && (
                        <p className="text-xs text-gray-500">
                          Disponible : <strong>{product.quantity} {product.unit || "unités"}</strong>
                        </p>
                      )}
                      {product.price != null && product.quantity != null && (
                        <p className="text-xs font-semibold text-green-700">
                          Valeur totale : {(product.price * product.quantity).toFixed(2)} DH
                        </p>
                      )}
                      {product.location && (
                        <span className="flex items-center gap-1 text-xs text-gray-400">
                          <MapPin className="h-3 w-3" /> {product.location}
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default MarketplacePage;
