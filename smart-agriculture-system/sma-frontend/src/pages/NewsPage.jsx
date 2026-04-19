import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { Newspaper, ArrowLeft, User, Calendar } from "lucide-react";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import { newsAPI, getImageUrl } from "../services/api";

const NewsListView = () => {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState("");
  const categories = [
    { label: "Technologie", value: "technology" },
    { label: "Tendances du Marché", value: "market trends" },
    { label: "Durabilité", value: "sustainability" },
    { label: "Conseils", value: "tips" },
    { label: "Recherche", value: "research" },
  ];

  useEffect(() => {
    const params = {};
    if (category) params.category = category;
    newsAPI.getAll(params)
      .then((res) => setArticles(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [category]);

  return (
    <>
      {/* Header */}
      <div className="bg-gradient-to-r from-primary-800 to-primary-900 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-3xl lg:text-4xl font-bold text-white font-serif">Actualités & Conseils Agricoles</h1>
          <p className="mt-3 text-primary-200 max-w-xl mx-auto">Restez informé des dernières tendances, conseils et actualités du secteur agricole.</p>
          <div className="flex flex-wrap justify-center gap-2 mt-8">
            <button onClick={() => setCategory("")} className={`px-4 py-2 rounded-full text-sm font-medium transition ${!category ? "bg-white text-primary-800" : "bg-white/20 text-white hover:bg-white/30"}`}>
              Tout
            </button>
            {categories.map((c) => (
              <button key={c.value} onClick={() => setCategory(c.value)} className={`px-4 py-2 rounded-full text-sm font-medium transition ${category === c.value ? "bg-white text-primary-800" : "bg-white/20 text-white hover:bg-white/30"}`}>
                {c.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Articles */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {loading ? (
          <div className="flex items-center justify-center h-48"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-800" /></div>
        ) : articles.length === 0 ? (
          <div className="text-center py-20">
            <Newspaper className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-500">Aucun article pour le moment</h3>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {articles.map((article) => (
              <Link key={article.id} to={`/news/${article.id}`} className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow border border-gray-100">
                <div className="aspect-[16/10] overflow-hidden bg-gray-100">
                  {article.image_path ? (
                    <img src={getImageUrl(article.image_path)} alt={article.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary-100 to-primary-50">
                      <Newspaper className="h-12 w-12 text-primary-300" />
                    </div>
                  )}
                </div>
                <div className="p-6">
                  {article.category && (
                    <span className="inline-block px-3 py-1 text-xs font-medium text-primary-800 bg-primary-50 rounded-full mb-3 capitalize">{article.category}</span>
                  )}
                  <h3 className="text-lg font-semibold text-gray-900 group-hover:text-primary-800 transition-colors line-clamp-2">{article.title}</h3>
                  <p className="text-sm text-gray-500 mt-2 line-clamp-2">{article.content}</p>
                  <div className="flex items-center gap-3 mt-4 text-xs text-gray-400">
                    {article.source && <span className="flex items-center gap-1"><User className="h-3 w-3" /> {article.source}</span>}
                    <span className="flex items-center gap-1"><Calendar className="h-3 w-3" /> {new Date(article.created_at).toLocaleDateString()}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </>
  );
};

const NewsDetailView = () => {
  const { id } = useParams();
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    newsAPI.getOne(id)
      .then((res) => setArticle(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="flex items-center justify-center h-48"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-800" /></div>;
  if (!article) return <div className="text-center py-20"><p className="text-gray-500">Article non trouvé</p></div>;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <Link to="/news" className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-primary-800 mb-6">
        <ArrowLeft className="h-4 w-4" /> Retour aux actualités
      </Link>
      {article.image_path && (
        <img src={getImageUrl(article.image_path)} alt={article.title} className="w-full h-72 object-cover rounded-2xl mb-8" />
      )}
      {article.category && (
        <span className="inline-block px-3 py-1 text-xs font-medium text-primary-800 bg-primary-50 rounded-full mb-4 capitalize">{article.category}</span>
      )}
      <h1 className="text-3xl lg:text-4xl font-bold text-gray-900 font-serif">{article.title}</h1>
      <div className="flex items-center gap-4 mt-4 text-sm text-gray-500">
        {article.source && <span className="flex items-center gap-1"><User className="h-4 w-4" /> {article.source}</span>}
        <span className="flex items-center gap-1"><Calendar className="h-4 w-4" /> {new Date(article.created_at).toLocaleDateString()}</span>
      </div>
      <div className="mt-8 prose prose-gray max-w-none">
        <p className="text-gray-700 leading-relaxed whitespace-pre-line">{article.content}</p>
      </div>
    </div>
  );
};

const NewsPage = () => {
  const { id } = useParams();
  return (
    <div className="min-h-screen bg-cream-50">
      <Navbar />
      <div className="pt-16">
        {id ? <NewsDetailView /> : <NewsListView />}
      </div>
      <Footer />
    </div>
  );
};

export default NewsPage;
