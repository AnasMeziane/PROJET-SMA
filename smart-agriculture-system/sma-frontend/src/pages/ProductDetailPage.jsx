import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { ArrowLeft, MapPin, User, MessageSquare, ShoppingCart } from "lucide-react";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import { productAPI, messageAPI, getImageUrl } from "../services/api";
import { useAuth } from "../context/AuthContext";

const ProductDetailPage = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);

  useEffect(() => {
    productAPI.getOne(id)
      .then((res) => setProduct(res.data))
      .catch(() => navigate("/marketplace"))
      .finally(() => setLoading(false));
  }, [id, navigate]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!user) { navigate("/login"); return; }
    if (!message.trim()) return;
    setSending(true);
    try {
      await messageAPI.send({
        receiver_id: product.seller_id,
        product_id: product.id,
        content: message,
      });
      alert("Message envoyé au vendeur !");
      setMessage("");
    } catch (err) {
      alert(err.response?.data?.detail || "Erreur lors de l'envoi");
    } finally {
      setSending(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-cream-50">
        <Navbar />
        <div className="flex items-center justify-center h-96">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-800" />
        </div>
      </div>
    );
  }

  if (!product) return null;

  return (
    <div className="min-h-screen bg-cream-50">
      <Navbar />
      <div className="pt-20 pb-16">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link to="/marketplace" className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-primary-800 mb-6">
            <ArrowLeft className="h-4 w-4" /> Retour au Marketplace
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
            {/* Image */}
            <div className="bg-white rounded-2xl overflow-hidden border border-gray-100">
              {product.image_path ? (
                <img src={getImageUrl(product.image_path)} alt={product.title} className="w-full h-96 object-cover" />
              ) : (
                <div className="w-full h-96 flex items-center justify-center bg-gray-50 text-gray-300">
                  <ShoppingCart className="h-20 w-20" />
                </div>
              )}
            </div>

            {/* Details */}
            <div>
              {product.category && (
                <span className="inline-block px-3 py-1 text-xs font-medium text-primary-800 bg-primary-50 rounded-full mb-3 capitalize">
                  {product.category}
                </span>
              )}
              <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 font-serif">{product.title}</h1>

              <p className="text-3xl font-bold text-primary-800 mt-4">
                {product.price?.toFixed(2)} DH
                {product.unit && <span className="text-base text-gray-400 font-normal ml-1">/ {product.unit}</span>}
              </p>

              {product.quantity != null && (
                <p className="text-sm text-gray-500 mt-2">
                  Quantité disponible : <strong>{product.quantity} {product.unit || "unités"}</strong>
                </p>
              )}

              {product.price != null && product.quantity != null && (
                <div className="mt-3 inline-flex items-center gap-2 px-4 py-2 bg-green-50 border border-green-200 rounded-xl">
                  <span className="text-sm text-gray-600">Prix total :</span>
                  <span className="text-lg font-bold text-green-700">
                    {(product.price * product.quantity).toFixed(2)} DH
                  </span>
                  <span className="text-xs text-gray-400">({product.price?.toFixed(2)} DH × {product.quantity} {product.unit || "unités"})</span>
                </div>
              )}

              {product.location && (
                <p className="flex items-center gap-1.5 text-sm text-gray-500 mt-2">
                  <MapPin className="h-4 w-4" /> {product.location}
                </p>
              )}

              {product.description && (
                <div className="mt-6">
                  <h3 className="text-sm font-semibold text-gray-700 mb-2">Description</h3>
                  <p className="text-sm text-gray-600 leading-relaxed">{product.description}</p>
                </div>
              )}

              {/* Seller */}
              {product.seller && (
                <div className="mt-6 flex items-center gap-3 p-4 bg-cream-100 rounded-xl">
                  <div className="w-10 h-10 rounded-full bg-primary-200 flex items-center justify-center">
                    <User className="h-5 w-5 text-primary-800" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{product.seller.name}</p>
                    <p className="text-xs text-gray-500 capitalize">{product.seller.role} {product.seller.location ? `• ${product.seller.location}` : ""}</p>
                  </div>
                </div>
              )}

              {/* Contact Seller — visible to farmers and buyers, not admins, not own product */}
              {user?.role !== "admin" && user?.id !== product.seller_id && (
                <form onSubmit={handleSendMessage} className="mt-6">
                  <h3 className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2">
                    <MessageSquare className="h-4 w-4" /> Contacter le vendeur
                  </h3>
                  <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Écrire un message au vendeur..."
                    rows={3}
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-primary-500 outline-none resize-none"
                  />
                  <button type="submit" disabled={sending} className="mt-3 w-full py-3 text-sm font-semibold text-white bg-primary-800 rounded-xl hover:bg-primary-900 transition disabled:opacity-50">
                    {sending ? "Envoi..." : "Envoyer le message"}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default ProductDetailPage;
