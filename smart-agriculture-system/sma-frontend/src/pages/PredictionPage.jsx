import React, { useState, useEffect } from "react";
import { Brain, Loader2, TrendingUp, AlertTriangle, DollarSign, Lightbulb, Trash2, Eye, X, MapPin, Leaf, Droplets, Calendar, BarChart2 } from "lucide-react";
import { predictionAPI } from "../services/api";

const cropTypes = ["Wheat", "Rice", "Corn", "Maize", "Soybean", "Cotton", "Sugarcane", "Potato", "Tomato", "Barley", "Olive", "Date", "Citrus"];
const soilTypes = ["Clay", "Sandy", "Loamy", "Silt", "Peat", "Chalky", "Saline"];
const irrigationTypes = ["Drip", "Sprinkler", "Flood", "Rainfed", "Center_pivot", "Manual"];

const PredictionPage = () => {
  const [form, setForm] = useState({
    crop_type: "",
    land_area: "",
    soil_type: "",
    irrigation_type: "",
    planting_date: "",
    location: "",
  });
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [selectedPrediction, setSelectedPrediction] = useState(null);

  useEffect(() => {
    predictionAPI.getAll().then((res) => setHistory(res.data)).catch(() => {});
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setResult(null);
    try {
      const res = await predictionAPI.create({
        ...form,
        land_area: parseFloat(form.land_area),
      });
      setResult(res.data);
      setHistory((prev) => [res.data, ...prev]);
    } catch (err) {
      alert(err.response?.data?.detail || "Erreur lors de la prédiction");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Supprimer cette prédiction ?")) return;
    try {
      await predictionAPI.delete(id);
      setHistory((prev) => prev.filter((p) => p.id !== id));
    } catch (err) {
      alert("Erreur lors de la suppression");
    }
  };

  const parseRecommendations = (rec) => {
    if (!rec) return [];
    try { return JSON.parse(rec); } catch { return [rec]; }
  };

  const riskColor = (level) => {
    if (!level) return "text-gray-500";
    const l = level.toLowerCase();
    if (l === "low") return "text-green-600 bg-green-50";
    if (l === "medium") return "text-yellow-600 bg-yellow-50";
    return "text-red-600 bg-red-50";
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Form */}
        <div className="bg-white rounded-2xl p-6 border border-gray-100">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-purple-100 flex items-center justify-center">
              <Brain className="h-5 w-5 text-purple-600" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Crop Yield Prediction</h2>
              <p className="text-sm text-gray-500">Fill in your farm details</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Crop Type</label>
              <select value={form.crop_type} onChange={(e) => setForm({ ...form, crop_type: e.target.value })} required className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-primary-500 outline-none">
                <option value="">Select crop</option>
                {cropTypes.map((c) => <option key={c} value={c.toLowerCase()}>{c}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Land Area (hectares)</label>
                <input type="number" step="0.1" value={form.land_area} onChange={(e) => setForm({ ...form, land_area: e.target.value })} required placeholder="e.g. 5.0" className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-primary-500 outline-none" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Soil Type</label>
                <select value={form.soil_type} onChange={(e) => setForm({ ...form, soil_type: e.target.value })} required className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-primary-500 outline-none">
                  <option value="">Select soil</option>
                  {soilTypes.map((s) => <option key={s} value={s.toLowerCase()}>{s}</option>)}
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Irrigation Type</label>
                <select value={form.irrigation_type} onChange={(e) => setForm({ ...form, irrigation_type: e.target.value })} required className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-primary-500 outline-none">
                  <option value="">Select irrigation</option>
                  {irrigationTypes.map((i) => <option key={i} value={i.toLowerCase()}>{i}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Planting Date</label>
                <input type="date" value={form.planting_date} onChange={(e) => setForm({ ...form, planting_date: e.target.value })} required className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-primary-500 outline-none" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
              <input type="text" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} required placeholder="e.g. Marrakech" className="w-full px-4 py-2.5 rounded-xl border border-gray-200 text-sm focus:ring-2 focus:ring-primary-500 outline-none" />
            </div>
            <button type="submit" disabled={loading} className="w-full py-3 text-sm font-semibold text-white bg-primary-800 rounded-xl hover:bg-primary-900 transition disabled:opacity-50 flex items-center justify-center gap-2">
              {loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Analyzing...</> : <><Brain className="h-4 w-4" /> Get Prediction</>}
            </button>
          </form>
        </div>

        {/* Results */}
        <div>
          {result ? (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900">Prediction Results</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-white rounded-xl p-5 border border-gray-100 text-center">
                  <TrendingUp className="h-6 w-6 text-green-600 mx-auto mb-2" />
                  <p className="text-2xl font-bold text-gray-900">{result.predicted_yield}</p>
                  <p className="text-xs text-gray-500 mt-1">Predicted Yield (tonnes)</p>
                </div>
                <div className="bg-white rounded-xl p-5 border border-gray-100 text-center">
                  <AlertTriangle className="h-6 w-6 text-yellow-500 mx-auto mb-2" />
                  <p className={`text-lg font-bold px-3 py-1 rounded-full inline-block ${riskColor(result.risk_level)}`}>{result.risk_level}</p>
                  <p className="text-xs text-gray-500 mt-1">Risk Level</p>
                </div>
                <div className="bg-white rounded-xl p-5 border border-gray-100 text-center">
                  <DollarSign className="h-6 w-6 text-blue-600 mx-auto mb-2" />
                  <p className="text-2xl font-bold text-gray-900">{result.expected_profit?.toLocaleString()} DH</p>
                  <p className="text-xs text-gray-500 mt-1">Expected Profit</p>
                </div>
              </div>

              {/* Weather */}
              <div className="bg-white rounded-xl p-5 border border-gray-100">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-sm font-semibold text-gray-700">Weather Data Used</h4>
                  <span className="text-xs text-gray-400">Source : Open-Meteo (live)</span>
                </div>
                <div className="flex gap-6 text-sm">
                  <span className="text-gray-600">🌡️ {result.temperature}°C</span>
                  <span className="text-gray-600">💧 {result.humidity}%</span>
                  <span className="text-gray-600">🌧️ {result.rainfall} mm/an</span>
                </div>
                <p className="text-xs text-gray-400 mt-2">Temp. & humidité en temps réel · Pluviométrie estimée sur les 30 derniers jours, annualisée</p>
              </div>

              {/* Recommendations */}
              <div className="bg-white rounded-xl p-5 border border-gray-100">
                <div className="flex items-center gap-2 mb-3">
                  <Lightbulb className="h-5 w-5 text-yellow-500" />
                  <h4 className="text-sm font-semibold text-gray-700">Recommendations</h4>
                </div>
                <ul className="space-y-2">
                  {parseRecommendations(result.recommendations).map((rec, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-gray-600">
                      <span className="text-primary-600 mt-0.5">•</span>
                      {rec}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-2xl p-12 border border-gray-100 text-center">
              <Brain className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-500">No prediction yet</h3>
              <p className="text-sm text-gray-400 mt-1">Fill in the form and click "Get Prediction"</p>
            </div>
          )}

          {/* History Toggle */}
          {history.length > 0 && (
            <button onClick={() => setShowHistory(!showHistory)} className="mt-6 text-sm font-medium text-primary-700 hover:text-primary-900">
              {showHistory ? "Hide" : "Show"} History ({history.length})
            </button>
          )}
        </div>
      </div>

      {/* History */}
      {showHistory && history.length > 0 && (
        <div className="mt-8">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Prediction History</h3>
          <div className="space-y-3">
            {history.map((p) => (
              <div key={p.id} className="bg-white rounded-xl p-4 border border-gray-100 flex items-center justify-between">
                <div className="flex items-center gap-6">
                  <div>
                    <p className="font-medium text-gray-900 capitalize">{p.crop_type}</p>
                    <p className="text-xs text-gray-500">{p.location} • {new Date(p.created_at).toLocaleDateString()}</p>
                  </div>
                  <div className="hidden sm:flex items-center gap-4 text-sm">
                    <span className="text-gray-600">Yield: <strong>{p.predicted_yield}t</strong></span>
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${riskColor(p.risk_level)}`}>{p.risk_level}</span>
                    <span className="text-gray-600">{p.expected_profit?.toLocaleString()} DH</span>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <button onClick={() => setSelectedPrediction(p)} className="p-2 text-gray-400 hover:text-primary-600 transition" title="Voir les détails">
                    <Eye className="h-4 w-4" />
                  </button>
                  <button onClick={() => handleDelete(p.id)} className="p-2 text-gray-400 hover:text-red-500 transition" title="Supprimer">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      {/* Detail Modal */}
      {selectedPrediction && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-purple-100 flex items-center justify-center">
                  <Brain className="h-5 w-5 text-purple-600" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-gray-900 capitalize">{selectedPrediction.crop_type}</h2>
                  <p className="text-sm text-gray-500">{selectedPrediction.location} • {new Date(selectedPrediction.created_at).toLocaleDateString('fr-FR')}</p>
                </div>
              </div>
              <button onClick={() => setSelectedPrediction(null)} className="p-2 text-gray-400 hover:text-gray-700 rounded-xl hover:bg-gray-100 transition">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              {/* KPIs */}
              <div className="grid grid-cols-3 gap-3">
                <div className="bg-green-50 rounded-xl p-4 text-center">
                  <TrendingUp className="h-5 w-5 text-green-600 mx-auto mb-1" />
                  <p className="text-xl font-bold text-gray-900">{selectedPrediction.predicted_yield}<span className="text-sm font-normal text-gray-500"> t</span></p>
                  <p className="text-xs text-gray-500">Rendement prévu</p>
                </div>
                <div className="bg-yellow-50 rounded-xl p-4 text-center">
                  <AlertTriangle className="h-5 w-5 text-yellow-500 mx-auto mb-1" />
                  <p className={`text-base font-bold px-2 py-0.5 rounded-full inline-block ${riskColor(selectedPrediction.risk_level)}`}>{selectedPrediction.risk_level}</p>
                  <p className="text-xs text-gray-500 mt-1">Niveau de risque</p>
                </div>
                <div className="bg-blue-50 rounded-xl p-4 text-center">
                  <DollarSign className="h-5 w-5 text-blue-600 mx-auto mb-1" />
                  <p className="text-xl font-bold text-gray-900">{selectedPrediction.expected_profit?.toLocaleString()}<span className="text-sm font-normal text-gray-500"> DH</span></p>
                  <p className="text-xs text-gray-500">Profit estimé</p>
                </div>
              </div>

              {/* Farm Info */}
              <div className="bg-gray-50 rounded-xl p-4">
                <h4 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2"><Leaf className="h-4 w-4 text-green-500" /> Informations de la parcelle</h4>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div><span className="text-gray-500">Culture :</span> <span className="font-medium capitalize">{selectedPrediction.crop_type}</span></div>
                  <div><span className="text-gray-500">Surface :</span> <span className="font-medium">{selectedPrediction.land_area} ha</span></div>
                  <div><span className="text-gray-500">Type de sol :</span> <span className="font-medium capitalize">{selectedPrediction.soil_type}</span></div>
                  <div><span className="text-gray-500">Irrigation :</span> <span className="font-medium capitalize">{selectedPrediction.irrigation_type}</span></div>
                  <div><span className="text-gray-500">Localisation :</span> <span className="font-medium">{selectedPrediction.location}</span></div>
                  <div><span className="text-gray-500">Date plantation :</span> <span className="font-medium">{new Date(selectedPrediction.created_at).toLocaleDateString('fr-FR')}</span></div>
                </div>
              </div>

              {/* Weather */}
              <div className="bg-sky-50 rounded-xl p-4">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-sm font-semibold text-gray-700 flex items-center gap-2"><Droplets className="h-4 w-4 text-sky-500" /> Données météo utilisées</h4>
                  <span className="text-xs text-gray-400">Source : Open-Meteo</span>
                </div>
                <div className="flex gap-6 text-sm">
                  <span className="text-gray-700">🌡️ <strong>{selectedPrediction.temperature}°C</strong></span>
                  <span className="text-gray-700">💧 <strong>{selectedPrediction.humidity}%</strong> humidité</span>
                  <span className="text-gray-700">🌧️ <strong>{selectedPrediction.rainfall} mm/an</strong> pluviométrie</span>
                </div>
                <p className="text-xs text-gray-400 mt-2">Temp. & humidité en temps réel · Pluviométrie estimée (30j annualisée)</p>
              </div>

              {/* Recommendations */}
              <div className="bg-white rounded-xl border border-gray-100 p-4">
                <h4 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2"><Lightbulb className="h-4 w-4 text-yellow-500" /> Recommandations CropCareAI</h4>
                <ul className="space-y-2">
                  {parseRecommendations(selectedPrediction.recommendations).map((rec, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm text-gray-600 py-1.5 border-b border-gray-50 last:border-0">
                      <span className="text-primary-600 mt-0.5 shrink-0">•</span>
                      <span>{rec}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <button onClick={() => setSelectedPrediction(null)} className="w-full py-2.5 text-sm font-medium text-gray-600 bg-gray-100 rounded-xl hover:bg-gray-200 transition">
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PredictionPage;
