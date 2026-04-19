import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Brain, Scan, ShoppingCart, Newspaper, TrendingUp, Users, ArrowRight } from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { predictionAPI, diseaseAPI, productAPI, adminAPI } from "../services/api";

const StatCard = ({ icon: Icon, label, value, color, link }) => (
  <Link
    to={link}
    className="bg-white rounded-2xl p-6 border border-gray-100 hover:shadow-md transition-shadow group"
  >
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm text-gray-500">{label}</p>
        <p className="text-3xl font-bold text-gray-900 mt-1">{value}</p>
      </div>
      <div className={`w-12 h-12 rounded-xl ${color} flex items-center justify-center`}>
        <Icon className="h-6 w-6 text-white" />
      </div>
    </div>
    <div className="mt-4 flex items-center gap-1 text-sm text-primary-700 font-medium opacity-0 group-hover:opacity-100 transition-opacity">
      View details <ArrowRight className="h-3.5 w-3.5" />
    </div>
  </Link>
);

const DashboardPage = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        if (user?.role === "admin") {
          const res = await adminAPI.getDashboard();
          setStats(res.data);
        } else {
          const [preds, detections, products] = await Promise.allSettled([
            predictionAPI.getAll(),
            diseaseAPI.getAll(),
            productAPI.getMy(),
          ]);
          setStats({
            predictions: preds.status === "fulfilled" ? preds.value.data.length : 0,
            detections: detections.status === "fulfilled" ? detections.value.data.length : 0,
            products: products.status === "fulfilled" ? products.value.data.length : 0,
          });
        }
      } catch (err) {
        console.error("Failed to fetch stats", err);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, [user]);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-800" />
      </div>
    );
  }

  return (
    <div>
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-primary-800 to-primary-900 rounded-2xl p-8 mb-8 text-white">
        <h2 className="text-2xl font-bold font-serif">
          Welcome back, {user?.name}! 👋
        </h2>
        <p className="mt-2 text-primary-200">
          {user?.role === "farmer"
            ? "Manage your crops, detect diseases, and sell your products."
            : user?.role === "admin"
            ? "Manage users, products, and platform content."
            : "Browse products, contact farmers, and make purchases."}
        </p>
      </div>

      {/* Stats Grid */}
      {user?.role === "admin" ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard icon={Users} label="Total Users" value={stats.total_users || 0} color="bg-blue-500" link="/dashboard/users" />
          <StatCard icon={ShoppingCart} label="Active Products" value={stats.active_products || 0} color="bg-green-500" link="/dashboard/all-products" />
          <StatCard icon={Brain} label="Predictions" value={stats.total_predictions || 0} color="bg-purple-500" link="/dashboard/predictions" />
          <StatCard icon={Newspaper} label="News Articles" value={stats.total_news || 0} color="bg-orange-500" link="/dashboard/news-manage" />
        </div>
      ) : user?.role === "farmer" ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard icon={Brain} label="My Predictions" value={stats.predictions || 0} color="bg-purple-500" link="/dashboard/predictions" />
          <StatCard icon={Scan} label="Disease Scans" value={stats.detections || 0} color="bg-red-500" link="/dashboard/diseases" />
          <StatCard icon={ShoppingCart} label="My Products" value={stats.products || 0} color="bg-green-500" link="/dashboard/my-products" />
          <StatCard icon={ShoppingCart} label="Marketplace" value="Browse" color="bg-orange-500" link="/marketplace" />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
          <StatCard icon={ShoppingCart} label="Marketplace" value="Browse" color="bg-green-500" link="/marketplace" />
          <StatCard icon={TrendingUp} label="Messages" value="Chat" color="bg-blue-500" link="/dashboard/messages" />
        </div>
      )}

      {/* Quick Actions */}
      <div className="mt-10">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {user?.role !== "buyer" && (
            <>
              <Link
                to="/dashboard/predictions"
                className="flex items-center gap-4 bg-white rounded-xl p-5 border border-gray-100 hover:border-primary-200 hover:shadow-sm transition-all"
              >
                <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
                  <Brain className="h-5 w-5 text-purple-600" />
                </div>
                <div>
                  <p className="font-medium text-gray-900">New Prediction</p>
                  <p className="text-xs text-gray-500">Predict crop yield</p>
                </div>
              </Link>
              <Link
                to="/dashboard/diseases"
                className="flex items-center gap-4 bg-white rounded-xl p-5 border border-gray-100 hover:border-primary-200 hover:shadow-sm transition-all"
              >
                <div className="w-10 h-10 rounded-lg bg-red-100 flex items-center justify-center">
                  <Scan className="h-5 w-5 text-red-600" />
                </div>
                <div>
                  <p className="font-medium text-gray-900">Detect Disease</p>
                  <p className="text-xs text-gray-500">Upload plant photo</p>
                </div>
              </Link>
            </>
          )}
          <Link
            to="/marketplace"
            className="flex items-center gap-4 bg-white rounded-xl p-5 border border-gray-100 hover:border-primary-200 hover:shadow-sm transition-all"
          >
            <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
              <ShoppingCart className="h-5 w-5 text-green-600" />
            </div>
            <div>
              <p className="font-medium text-gray-900">Marketplace</p>
              <p className="text-xs text-gray-500">Browse products</p>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
