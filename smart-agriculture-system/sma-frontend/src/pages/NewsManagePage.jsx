import React, { useState, useEffect, useRef } from "react";
import { Plus, Edit2, Trash2, Image, X, Loader2, Newspaper, Upload, Globe, Search, Download, Check, ExternalLink } from "lucide-react";
import { newsAPI, getImageUrl } from "../services/api";

const categories = [
  { label: "Technologie", value: "technology" },
  { label: "Tendances du Marché", value: "market trends" },
  { label: "Durabilité", value: "sustainability" },
  { label: "Conseils", value: "tips" },
  { label: "Recherche", value: "research" },
];

const NewsManagePage = () => {
  const [tab, setTab] = useState("local");
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({ title: "", content: "", category: "" });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const fileInputRef = useRef(null);

  // External news state
  const [extArticles, setExtArticles] = useState([]);
  const [extLoading, setExtLoading] = useState(false);
  const [extError, setExtError] = useState("");
  const [extQuery, setExtQuery] = useState("agriculture maroc");
  const [importingId, setImportingId] = useState(null);
  const [importedTitles, setImportedTitles] = useState(new Set());

  const fetchArticles = async () => {
    try {
      const res = await newsAPI.getAll({});
      setArticles(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchArticles(); }, []);

  const resetForm = () => {
    setForm({ title: "", content: "", category: "" });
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

  const handleEdit = (article) => {
    setForm({ title: article.title, content: article.content, category: article.category || "" });
    setEditingId(article.id);
    setShowForm(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      let articleId = editingId;
      if (editingId) {
        await newsAPI.update(editingId, form);
      } else {
        const res = await newsAPI.create(form);
        articleId = res.data.id;
      }
      if (imageFile && articleId) {
        const formData = new FormData();
        formData.append("file", imageFile);
        await newsAPI.uploadImage(articleId, formData);
      }
      resetForm();
      fetchArticles();
    } catch (err) {
      alert(err.response?.data?.detail || "Erreur");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Supprimer cet article ?")) return;
    try {
      await newsAPI.delete(id);
      setArticles((prev) => prev.filter((a) => a.id !== id));
    } catch (err) {
      alert("Erreur");
    }
  };

  const handleImageUpload = async (articleId, e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append("file", file);
    try {
      await newsAPI.uploadImage(articleId, formData);
      fetchArticles();
    } catch (err) {
      alert("Erreur upload image");
    }
  };

  // ---------- External news functions ----------
  const fetchExternalNews = async () => {
    setExtLoading(true);
    setExtError("");
    try {
      const res = await newsAPI.fetchExternal({ query: extQuery, page_size: 15 });
      setExtArticles(res.data.articles || []);
    } catch (err) {
      const detail = err.response?.data?.detail || "Erreur lors de la récupération des actualités externes";
      setExtError(detail);
      setExtArticles([]);
    } finally {
      setExtLoading(false);
    }
  };

  const handleImport = async (extArt, index) => {
    setImportingId(index);
    try {
      await newsAPI.importExternal({
        title: extArt.title,
        content: extArt.content,
        source: extArt.source,
        image_url: extArt.image_url,
        category: "technology",
      });
      setImportedTitles((prev) => new Set([...prev, extArt.title]));
      fetchArticles();
    } catch (err) {
      alert(err.response?.data?.detail || "Erreur lors de l'import");
    } finally {
      setImportingId(null);
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-800" /></div>;
  }

  return (
    <div className="max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold text-gray-900">Gestion des Actualités</h2>
        <button onClick={() => { resetForm(); setShowForm(true); }} className="flex items-center gap-2 px-4 py-2.5 bg-primary-800 text-white rounded-xl text-sm font-medium hover:bg-primary-900 transition">
          <Plus className="h-4 w-4" /> Nouvel article
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-gray-100 rounded-xl p-1 mb-6">
        <button
          onClick={() => setTab("local")}
          className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition ${tab === "local" ? "bg-white text-primary-800 shadow-sm" : "text-gray-500 hover:text-gray-700"}`}
        >
          <Newspaper className="h-4 w-4" /> Mes articles ({articles.length})
        </button>
        <button
          onClick={() => setTab("external")}
          className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition ${tab === "external" ? "bg-white text-primary-800 shadow-sm" : "text-gray-500 hover:text-gray-700"}`}
        >
          <Globe className="h-4 w-4" /> Importer des actualités
        </button>
      </div>

      {/* Form Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-lg font-semibold">{editingId ? "Modifier l'article" : "Nouvel article"}</h3>
              <button onClick={resetForm} className="p-1 text-gray-400 hover:text-gray-600"><X className="h-5 w-5" /></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Titre *</label>
                <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required className="w-full px-4 py-2.5 rounded-xl border text-sm focus:ring-2 focus:ring-primary-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Catégorie</label>
                <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="w-full px-4 py-2.5 rounded-xl border text-sm focus:ring-2 focus:ring-primary-500 outline-none">
                  <option value="">Sélectionner</option>
                  {categories.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Contenu *</label>
                <textarea value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} required rows={8} className="w-full px-4 py-2.5 rounded-xl border text-sm focus:ring-2 focus:ring-primary-500 outline-none resize-none" />
              </div>
              {/* Image Upload */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Image de l'article</label>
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
                    </div>
                  )}
                  <input ref={fileInputRef} type="file" accept="image/*" onChange={handleFileSelect} className="hidden" />
                </div>
                {imagePreview && (
                  <button type="button" onClick={() => { setImageFile(null); setImagePreview(null); }} className="mt-2 text-xs text-red-500 hover:text-red-700">Supprimer l'image</button>
                )}
              </div>
              <button type="submit" disabled={saving} className="w-full py-3 text-sm font-semibold text-white bg-primary-800 rounded-xl hover:bg-primary-900 transition disabled:opacity-50 flex items-center justify-center gap-2">
                {saving ? <><Loader2 className="h-4 w-4 animate-spin" /> Enregistrement...</> : editingId ? "Modifier l'article" : "Publier l'article"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ========== LOCAL TAB ========== */}
      {tab === "local" && (
        <>
          {articles.length === 0 ? (
            <div className="text-center py-20 bg-white rounded-2xl border border-gray-100">
              <Newspaper className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-500">Aucun article pour le moment</h3>
              <p className="text-sm text-gray-400 mt-1">Cliquez sur "Nouvel article" ou importez depuis l'onglet "Importer des actualités"</p>
            </div>
          ) : (
            <div className="space-y-4">
              {articles.map((article) => (
                <div key={article.id} className="bg-white rounded-xl p-4 border border-gray-100 flex items-center gap-4">
                  <div className="relative w-20 h-20 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                    {article.image_path ? (
                      <img src={getImageUrl(article.image_path)} alt="" className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-primary-50"><Newspaper className="h-6 w-6 text-primary-300" /></div>
                    )}
                    <label className="absolute inset-0 flex items-center justify-center bg-black/30 opacity-0 hover:opacity-100 transition cursor-pointer">
                      <Image className="h-5 w-5 text-white" />
                      <input type="file" accept="image/*" onChange={(e) => handleImageUpload(article.id, e)} className="hidden" />
                    </label>
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-gray-900">{article.title}</h3>
                    <p className="text-sm text-gray-500 truncate">{article.content}</p>
                    <div className="flex items-center gap-3 mt-1 text-xs text-gray-400">
                      {article.source && <span>{article.source}</span>}
                      {article.category && <span className="capitalize">{article.category}</span>}
                      {article.created_at && <span>{new Date(article.created_at).toLocaleDateString()}</span>}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => handleEdit(article)} className="p-2 text-gray-400 hover:text-blue-600 transition"><Edit2 className="h-4 w-4" /></button>
                    <button onClick={() => handleDelete(article.id)} className="p-2 text-gray-400 hover:text-red-500 transition"><Trash2 className="h-4 w-4" /></button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* ========== EXTERNAL TAB ========== */}
      {tab === "external" && (
        <div>
          {/* Search bar */}
          <div className="flex gap-3 mb-6">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <input
                value={extQuery}
                onChange={(e) => setExtQuery(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && fetchExternalNews()}
                placeholder="Rechercher des actualités (ex: agriculture maroc, irrigation, bio...)"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm focus:ring-2 focus:ring-primary-500 outline-none"
              />
            </div>
            <button
              onClick={fetchExternalNews}
              disabled={extLoading}
              className="flex items-center gap-2 px-5 py-2.5 bg-primary-800 text-white rounded-xl text-sm font-medium hover:bg-primary-900 transition disabled:opacity-50"
            >
              {extLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Globe className="h-4 w-4" />}
              Rechercher
            </button>
          </div>

          {/* Error */}
          {extError && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-4 mb-6">
              <p className="text-sm text-red-700">{extError}</p>
              {extError.includes("API") && (
                <p className="text-xs text-red-500 mt-1">
                  Vous devez configurer la variable d'environnement <code className="bg-red-100 px-1 rounded">NEWS_API_KEY</code> avec votre clé de <a href="https://newsapi.org/register" target="_blank" rel="noreferrer" className="underline font-medium">newsapi.org</a> (gratuite).
                </p>
              )}
            </div>
          )}

          {/* Empty state */}
          {!extLoading && extArticles.length === 0 && !extError && (
            <div className="text-center py-16 bg-white rounded-2xl border border-gray-100">
              <Globe className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-500">Rechercher des actualités agricoles</h3>
              <p className="text-sm text-gray-400 mt-1 max-w-md mx-auto">
                Tapez un mot-clé et cliquez "Rechercher" pour trouver des articles d'actualité que vous pouvez importer et publier pour vos utilisateurs.
              </p>
            </div>
          )}

          {/* Loading */}
          {extLoading && (
            <div className="flex items-center justify-center h-48">
              <div className="flex flex-col items-center gap-3">
                <Loader2 className="h-8 w-8 animate-spin text-primary-800" />
                <span className="text-sm text-gray-500">Recherche en cours...</span>
              </div>
            </div>
          )}

          {/* External articles list */}
          {!extLoading && extArticles.length > 0 && (
            <div className="space-y-4">
              <p className="text-sm text-gray-500 mb-2">{extArticles.length} article(s) trouvé(s)</p>
              {extArticles.map((art, idx) => {
                const alreadyImported = importedTitles.has(art.title);
                return (
                  <div key={idx} className="bg-white rounded-xl p-4 border border-gray-100 flex gap-4">
                    {/* Thumbnail */}
                    <div className="w-24 h-20 rounded-lg overflow-hidden bg-gray-100 flex-shrink-0">
                      {art.image_url ? (
                        <img src={art.image_url} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-primary-50"><Newspaper className="h-6 w-6 text-primary-300" /></div>
                      )}
                    </div>
                    {/* Content */}
                    <div className="flex-1 min-w-0">
                      <h3 className="font-medium text-gray-900 line-clamp-1">{art.title}</h3>
                      <p className="text-sm text-gray-500 mt-0.5 line-clamp-2">{art.content}</p>
                      <div className="flex items-center gap-3 mt-1.5 text-xs text-gray-400">
                        {art.source && <span className="font-medium">{art.source}</span>}
                        {art.published_at && <span>{art.published_at}</span>}
                        {art.url && (
                          <a href={art.url} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-primary-600 hover:text-primary-800">
                            <ExternalLink className="h-3 w-3" /> Voir l'original
                          </a>
                        )}
                      </div>
                    </div>
                    {/* Import button */}
                    <div className="flex-shrink-0 flex items-center">
                      {alreadyImported ? (
                        <span className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-green-700 bg-green-50">
                          <Check className="h-4 w-4" /> Importé
                        </span>
                      ) : (
                        <button
                          onClick={() => handleImport(art, idx)}
                          disabled={importingId === idx}
                          className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-white bg-primary-800 hover:bg-primary-900 transition disabled:opacity-50"
                        >
                          {importingId === idx ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
                          Publier
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default NewsManagePage;
