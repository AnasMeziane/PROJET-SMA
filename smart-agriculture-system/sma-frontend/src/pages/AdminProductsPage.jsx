import React, { useState, useEffect } from "react";
import { ShoppingCart, Trash2, Search, MapPin } from "lucide-react";
import { productAPI, adminAPI, getImageUrl } from "../services/api";

const AdminProductsPage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      const res = await productAPI.getAll(params);
      setProducts(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchProducts(); }, []);

  const handleSearch = (e) => { e.preventDefault(); fetchProducts(); };

  const handleDelete = async (id) => {
    if (!window.confirm("Supprimer ce produit ?")) return;
    try {
      await adminAPI.deleteProduct(id);
      setProducts((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      alert(err.response?.data?.detail || "Erreur");
    }
  };

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-gray-900">Gestion des Produits</h2>
        <span className="text-sm text-gray-500">{products.length} produits</span>
      </div>

      <form onSubmit={handleSearch} className="mb-6 relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
        <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Rechercher des produits..." className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-primary-500 outline-none" />
      </form>

      {loading ? (
        <div className="flex items-center justify-center h-48"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-800" /></div>
      ) : products.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl border">
          <ShoppingCart className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">Aucun produit trouvé</p>
        </div>
      ) : (
        <div className="space-y-3">
          {products.map((product) => (
            <div key={product.id} className="bg-white rounded-xl p-4 border border-gray-100 flex items-center gap-4">
              <div className="w-16 h-16 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                {product.image_path ? (
                  <img src={getImageUrl(product.image_path)} alt="" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-300"><ShoppingCart className="h-5 w-5" /></div>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-medium text-gray-900">{product.title}</h3>
                <div className="flex items-center gap-3 mt-1 text-sm">
                  <span className="font-bold text-primary-800">{product.price?.toFixed(2)} DH</span>
                  {product.seller && <span className="text-gray-400">par {product.seller.name}</span>}
                  {product.location && <span className="flex items-center gap-1 text-gray-400"><MapPin className="h-3 w-3" /> {product.location}</span>}
                  <span className={`text-xs px-2 py-0.5 rounded-full ${product.status === "active" ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-500"}`}>{product.status}</span>
                </div>
              </div>
              <button onClick={() => handleDelete(product.id)} className="p-2 text-gray-400 hover:text-red-500 transition">
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminProductsPage;
