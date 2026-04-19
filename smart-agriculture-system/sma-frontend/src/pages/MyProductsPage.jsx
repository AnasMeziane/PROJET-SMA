import React, { useState, useEffect, useRef } from "react";
import { Plus, Edit2, Trash2, Image, X, Loader2, ShoppingCart, Upload } from "lucide-react";
import { productAPI, getImageUrl } from "../services/api";

const categories = [
  { label: "Légumes", value: "vegetables" },
  { label: "Fruits", value: "fruits" },
  { label: "Céréales", value: "grains" },
  { label: "Produits Laitiers", value: "dairy" },
  { label: "Herbes", value: "herbs" },
  { label: "Semences", value: "seeds" },
  { label: "Équipement", value: "equipment" },
];

const MyProductsPage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ title: "", description: "", price: "", category: "", quantity: "", unit: "", location: "" });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const fileInputRef = useRef(null);

  const fetchProducts = async () => {
    try {
      const res = await productAPI.getMy();
      setProducts(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchProducts(); }, []);

  const resetForm = () => {
    setForm({ title: "", description: "", price: "", category: "", quantity: "", unit: "", location: "" });
    setImageFile(null);
    setImagePreview(null);
    setEditingId(null);
    setShowForm(false);
  };

  const handleFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    const reader = new FileReader();
    reader.onload = (ev) => setImagePreview(ev.target.result);
    reader.readAsDataURL(file);
  };

  const handleEdit = (product) => {
    setForm({
      title: product.title || "",
      description: product.description || "",
      price: product.price?.toString() || "",
      category: product.category || "",
      quantity: product.quantity?.toString() || "",
      unit: product.unit || "",
      location: product.location || "",
    });
    setEditingId(product.id);
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const data = { ...form, price: parseFloat(form.price), quantity: form.quantity ? parseFloat(form.quantity) : null };
    try {
      let productId = editingId;
      if (editingId) {
        await productAPI.update(editingId, data);
      } else {
        const res = await productAPI.create(data);
        productId = res.data.id;
      }
      if (imageFile && productId) {
        const formData = new FormData();
        formData.append("file", imageFile);
        await productAPI.uploadImage(productId, formData);
      }
      resetForm();
      fetchProducts();
    } catch (err) {
      alert(err.response?.data?.detail || "Erreur");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Supprimer ce produit ?")) return;
    try {
      await productAPI.delete(id);
      setProducts((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      alert("Erreur");
    }
  };

  const handleImageUpload = async (productId, e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append("file", file);
    try {
      await productAPI.uploadImage(productId, formData);
      fetchProducts();
    } catch (err) {
      alert("Erreur upload image");
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-800" /></div>;
  }

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-gray-900">Mes Produits</h2>
        <button onClick={() => { resetForm(); setShowForm(true); }} className="flex items-center gap-2 px-4 py-2.5 bg-primary-800 text-white rounded-xl text-sm font-medium hover:bg-primary-900 transition">
          <Plus className="h-4 w-4" /> Ajouter un produit
        </button>
      </div>

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-semibold">{editingId ? "Modifier le produit" : "Nouveau produit"}</h3>
              <button onClick={resetForm} className="p-1 text-gray-400 hover:text-gray-600"><X className="h-5 w-5" /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nom du produit *</label>
                <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required className="w-full px-4 py-2.5 rounded-xl border text-sm focus:ring-2 focus:ring-primary-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} className="w-full px-4 py-2.5 rounded-xl border text-sm focus:ring-2 focus:ring-primary-500 outline-none resize-none" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Prix (DH) *</label>
                  <input type="number" step="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required className="w-full px-4 py-2.5 rounded-xl border text-sm focus:ring-2 focus:ring-primary-500 outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Catégorie</label>
                  <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border text-sm focus:ring-2 focus:ring-primary-500 outline-none">
                    <option value="">Sélectionner</option>
                    {categories.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Quantité</label>
                  <input type="number" step="0.1" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border text-sm focus:ring-2 focus:ring-primary-500 outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Unité</label>
                  <input value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} placeholder="kg, litre, g..." className="w-full px-4 py-2.5 rounded-xl border text-sm focus:ring-2 focus:ring-primary-500 outline-none" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Localisation</label>
                <input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} placeholder="Ville ou région" className="w-full px-4 py-2.5 rounded-xl border text-sm focus:ring-2 focus:ring-primary-500 outline-none" />
              </div>
              {/* Image Upload */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Image du produit</label>
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full border-2 border-dashed border-gray-200 rounded-xl p-4 text-center cursor-pointer hover:border-primary-400 transition"
                >
                  {imagePreview ? (
                    <img src={imagePreview} alt="Aperçu" className="mx-auto h-32 object-contain rounded-lg" />
                  ) : (
                    <div className="flex flex-col items-center gap-2 text-gray-400">
                      <Upload className="h-8 w-8" />
                      <span className="text-sm">Cliquez pour choisir une image</span>
                      <span className="text-xs">JPG, PNG, GIF, WebP</span>
                    </div>
                  )}
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/gif,image/webp"
                    onChange={handleFileSelect}
                    className="hidden"
                  />
                </div>
                {imagePreview && (
                  <button type="button" onClick={() => { setImageFile(null); setImagePreview(null); }} className="mt-2 text-xs text-red-500 hover:text-red-700">
                    Supprimer l'image
                  </button>
                )}
              </div>
              <button type="submit" disabled={saving} className="w-full py-3 text-sm font-semibold text-white bg-primary-800 rounded-xl hover:bg-primary-900 transition disabled:opacity-50 flex items-center justify-center gap-2">
                {saving ? <><Loader2 className="h-4 w-4 animate-spin" /> Enregistrement...</> : editingId ? "Modifier le produit" : "Créer le produit"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Products List */}
      {products.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl border border-gray-100">
          <ShoppingCart className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-500">Aucun produit pour l'instant</h3>
          <p className="text-sm text-gray-400 mt-1">Cliquez sur "Ajouter un produit" pour commencer à vendre</p>
        </div>
      ) : (
        <div className="space-y-4">
          {products.map((product) => (
            <div key={product.id} className="bg-white rounded-xl p-4 border border-gray-100 flex items-center gap-4">
              <div className="relative w-20 h-20 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                {product.image_path ? (
                  <img src={getImageUrl(product.image_path)} alt="" className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-300"><ShoppingCart className="h-6 w-6" /></div>
                )}
                <label className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 hover:opacity-100 transition cursor-pointer">
                  <Image className="h-5 w-5 text-white" />
                  <input type="file" accept="image/*" onChange={(e) => handleImageUpload(product.id, e)} className="hidden" />
                </label>
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-medium text-gray-900">{product.title}</h3>
                <p className="text-sm text-gray-500 truncate">{product.description || "Aucune description"}</p>
                <div className="flex items-center flex-wrap gap-3 mt-1">
                  <span className="text-sm font-bold text-primary-800">
                    {product.price?.toFixed(2)} DH{product.unit ? `/${product.unit}` : ""}
                  </span>
                  {product.quantity != null && (
                    <span className="text-xs text-gray-500">
                      Qté : <strong>{product.quantity} {product.unit || "unités"}</strong>
                    </span>
                  )}
                  {product.price != null && product.quantity != null && (
                    <span className="text-xs font-semibold text-green-700 bg-green-50 px-2 py-0.5 rounded-full">
                      Total : {(product.price * product.quantity).toFixed(2)} DH
                    </span>
                  )}
                  {product.category && <span className="text-xs text-gray-400 capitalize">{product.category}</span>}
                  <span className={`text-xs px-2 py-0.5 rounded-full ${product.status === "active" ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-500"}`}>{product.status}</span>
                </div>
              </div>
              <div className="flex gap-2">
                <button onClick={() => handleEdit(product)} className="p-2 text-gray-400 hover:text-blue-600 transition"><Edit2 className="h-4 w-4" /></button>
                <button onClick={() => handleDelete(product.id)} className="p-2 text-gray-400 hover:text-red-500 transition"><Trash2 className="h-4 w-4" /></button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyProductsPage;
