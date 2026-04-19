import React, { useState, useEffect, useRef } from "react";
import { Scan, Upload, Loader2, AlertCircle, ShieldCheck, Pill, Shield, Trash2, Eye, X } from "lucide-react";
import { diseaseAPI, getImageUrl } from "../services/api";

const DiseasePage = () => {
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [selectedDetection, setSelectedDetection] = useState(null);
  const fileRef = useRef(null);

  useEffect(() => {
    diseaseAPI.getAll().then((res) => setHistory(res.data)).catch(() => {});
  }, []);

  const handleFileChange = (e) => {
    const f = e.target.files?.[0];
    if (f) {
      setFile(f);
      setPreview(URL.createObjectURL(f));
      setResult(null);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    const f = e.dataTransfer.files?.[0];
    if (f && f.type.startsWith("image/")) {
      setFile(f);
      setPreview(URL.createObjectURL(f));
      setResult(null);
    }
  };

  const handleSubmit = async () => {
    if (!file) return;
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await diseaseAPI.detect(formData);
      setResult(res.data);
      setHistory((prev) => [res.data, ...prev]);
    } catch (err) {
      alert(err.response?.data?.detail || "Erreur lors de la détection");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Supprimer cette détection ?")) return;
    try {
      await diseaseAPI.delete(id);
      setHistory((prev) => prev.filter((d) => d.id !== id));
    } catch (err) {
      alert("Erreur lors de la suppression");
    }
  };

  const severityColor = (sev) => {
    if (!sev || sev === "Aucun" || sev === "None") return "text-green-600 bg-green-50";
    if (sev === "Faible" || sev === "Low") return "text-yellow-600 bg-yellow-50";
    if (sev === "Moyen" || sev === "Medium") return "text-orange-600 bg-orange-50";
    return "text-red-600 bg-red-50";
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Upload Area */}
        <div className="bg-white rounded-2xl p-6 border border-gray-100">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center">
              <Scan className="h-5 w-5 text-red-600" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Plant Disease Detection</h2>
              <p className="text-sm text-gray-500">Upload a photo of your plant</p>
            </div>
          </div>

          <div
            onClick={() => fileRef.current?.click()}
            onDrop={handleDrop}
            onDragOver={(e) => e.preventDefault()}
            className="border-2 border-dashed border-gray-200 rounded-xl p-8 text-center cursor-pointer hover:border-primary-400 transition-colors"
          >
            {preview ? (
              <img src={preview} alt="Preview" className="max-h-64 mx-auto rounded-lg object-contain" />
            ) : (
              <div>
                <Upload className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                <p className="text-sm text-gray-600 font-medium">Click or drag & drop an image</p>
                <p className="text-xs text-gray-400 mt-1">JPG, PNG, WEBP up to 10MB</p>
              </div>
            )}
          </div>
          <input ref={fileRef} type="file" accept="image/*" onChange={handleFileChange} className="hidden" />

          {file && (
            <div className="mt-4 flex gap-3">
              <button onClick={handleSubmit} disabled={loading} className="flex-1 py-3 text-sm font-semibold text-white bg-primary-800 rounded-xl hover:bg-primary-900 transition disabled:opacity-50 flex items-center justify-center gap-2">
                {loading ? <><Loader2 className="h-4 w-4 animate-spin" /> Analyzing...</> : <><Scan className="h-4 w-4" /> Detect Disease</>}
              </button>
              <button onClick={() => { setFile(null); setPreview(null); setResult(null); }} className="px-4 py-3 text-sm text-gray-600 bg-gray-100 rounded-xl hover:bg-gray-200 transition">
                Clear
              </button>
            </div>
          )}
        </div>

        {/* Results */}
        <div>
          {result ? (
            <div className="space-y-4">
              <h3 className="text-lg font-semibold text-gray-900">Detection Results</h3>

              {/* Disease Name & Confidence */}
              <div className="bg-white rounded-xl p-5 border border-gray-100">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <AlertCircle className="h-5 w-5 text-red-500" />
                    <h4 className="font-semibold text-gray-900">{result.disease_name}</h4>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${severityColor(result.severity)}`}>
                    {result.severity}
                  </span>
                </div>
                <div className="mb-3">
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className="text-gray-500">Confidence</span>
                    <span className="font-medium text-gray-900">{(result.confidence_score * 100).toFixed(1)}%</span>
                  </div>
                  <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full bg-primary-600 rounded-full transition-all" style={{ width: `${result.confidence_score * 100}%` }} />
                  </div>
                </div>
              </div>

              {/* Symptoms */}
              {result.symptoms && (
                <div className="bg-white rounded-xl p-5 border border-gray-100">
                  <div className="flex items-center gap-2 mb-2">
                    <AlertCircle className="h-5 w-5 text-orange-500" />
                    <h4 className="text-sm font-semibold text-gray-700">Symptômes observés</h4>
                  </div>
                  <p className="text-sm text-gray-600 leading-relaxed">{result.symptoms}</p>
                </div>
              )}

              {/* Description */}
              {result.description && (
                <div className="bg-white rounded-xl p-5 border border-gray-100">
                  <div className="flex items-center gap-2 mb-2">
                    <ShieldCheck className="h-5 w-5 text-blue-500" />
                    <h4 className="text-sm font-semibold text-gray-700">Description</h4>
                  </div>
                  <p className="text-sm text-gray-600 leading-relaxed">{result.description}</p>
                </div>
              )}

              {/* Treatment */}
              {result.treatment && (
                <div className="bg-white rounded-xl p-5 border border-gray-100">
                  <div className="flex items-center gap-2 mb-2">
                    <Pill className="h-5 w-5 text-green-500" />
                    <h4 className="text-sm font-semibold text-gray-700">Traitement recommandé</h4>
                  </div>
                  <p className="text-sm text-gray-600 leading-relaxed">{result.treatment}</p>
                </div>
              )}

              {/* Prevention */}
              {result.prevention && (
                <div className="bg-white rounded-xl p-5 border border-gray-100">
                  <div className="flex items-center gap-2 mb-2">
                    <Shield className="h-5 w-5 text-purple-500" />
                    <h4 className="text-sm font-semibold text-gray-700">Prévention</h4>
                  </div>
                  <p className="text-sm text-gray-600 leading-relaxed">{result.prevention}</p>
                </div>
              )}
            </div>
          ) : (
            <div className="bg-white rounded-2xl p-12 border border-gray-100 text-center">
              <Scan className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-500">No scan yet</h3>
              <p className="text-sm text-gray-400 mt-1">Upload a plant image and click "Detect Disease"</p>
            </div>
          )}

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
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Detection History</h3>
          <div className="space-y-3">
            {history.map((d) => (
              <div key={d.id} className="bg-white rounded-xl p-4 border border-gray-100 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  {d.image_path && (
                    <img src={getImageUrl(d.image_path)} alt="" className="w-12 h-12 rounded-lg object-cover" />
                  )}
                  <div>
                    <p className="font-medium text-gray-900">{d.disease_name}</p>
                    <p className="text-xs text-gray-500">{d.detected_at ? new Date(d.detected_at).toLocaleDateString('fr-FR') : ''} • Confiance: {d.confidence_score ? (d.confidence_score * 100).toFixed(1) : '?'}%</p>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${severityColor(d.severity)}`}>{d.severity}</span>
                </div>
                <div className="flex items-center gap-1">
                  <button onClick={() => setSelectedDetection(d)} className="p-2 text-gray-400 hover:text-primary-600 transition" title="Voir les détails">
                    <Eye className="h-4 w-4" />
                  </button>
                  <button onClick={() => handleDelete(d.id)} className="p-2 text-gray-400 hover:text-red-500 transition" title="Supprimer">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
      {/* Detail Modal */}
      {selectedDetection && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-red-100 flex items-center justify-center">
                  <Scan className="h-5 w-5 text-red-600" />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-gray-900">{selectedDetection.disease_name}</h2>
                  <p className="text-sm text-gray-500">{selectedDetection.detected_at ? new Date(selectedDetection.detected_at).toLocaleDateString('fr-FR') : ''}</p>
                </div>
              </div>
              <button onClick={() => setSelectedDetection(null)} className="p-2 text-gray-400 hover:text-gray-700 rounded-xl hover:bg-gray-100 transition">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="p-6 space-y-5">
              {/* Image + KPIs */}
              <div className="flex gap-4">
                {selectedDetection.image_path && (
                  <img src={getImageUrl(selectedDetection.image_path)} alt="" className="w-32 h-32 rounded-xl object-cover border border-gray-200" />
                )}
                <div className="flex-1 grid grid-cols-2 gap-3">
                  <div className="bg-red-50 rounded-xl p-4 text-center">
                    <AlertCircle className="h-5 w-5 text-red-500 mx-auto mb-1" />
                    <p className={`text-sm font-bold px-2 py-0.5 rounded-full inline-block ${severityColor(selectedDetection.severity)}`}>{selectedDetection.severity}</p>
                    <p className="text-xs text-gray-500 mt-1">Gravité</p>
                  </div>
                  <div className="bg-blue-50 rounded-xl p-4 text-center">
                    <ShieldCheck className="h-5 w-5 text-blue-500 mx-auto mb-1" />
                    <p className="text-xl font-bold text-gray-900">{selectedDetection.confidence_score ? (selectedDetection.confidence_score * 100).toFixed(1) : '?'}%</p>
                    <p className="text-xs text-gray-500">Confiance</p>
                  </div>
                </div>
              </div>

              {/* Symptoms */}
              {selectedDetection.symptoms && (
                <div className="bg-orange-50 rounded-xl p-4">
                  <h4 className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2"><AlertCircle className="h-4 w-4 text-orange-500" /> Symptômes observés</h4>
                  <p className="text-sm text-gray-600 leading-relaxed">{selectedDetection.symptoms}</p>
                </div>
              )}

              {/* Description */}
              {selectedDetection.description && (
                <div className="bg-gray-50 rounded-xl p-4">
                  <h4 className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-blue-500" /> Description</h4>
                  <p className="text-sm text-gray-600 leading-relaxed">{selectedDetection.description}</p>
                </div>
              )}

              {/* Treatment */}
              {selectedDetection.treatment && (
                <div className="bg-green-50 rounded-xl p-4">
                  <h4 className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2"><Pill className="h-4 w-4 text-green-500" /> Traitement recommandé</h4>
                  <p className="text-sm text-gray-600 leading-relaxed">{selectedDetection.treatment}</p>
                </div>
              )}

              {/* Prevention */}
              {selectedDetection.prevention && (
                <div className="bg-purple-50 rounded-xl p-4">
                  <h4 className="text-sm font-semibold text-gray-700 mb-2 flex items-center gap-2"><Shield className="h-4 w-4 text-purple-500" /> Prévention</h4>
                  <p className="text-sm text-gray-600 leading-relaxed">{selectedDetection.prevention}</p>
                </div>
              )}

              <button onClick={() => setSelectedDetection(null)} className="w-full py-2.5 text-sm font-medium text-gray-600 bg-gray-100 rounded-xl hover:bg-gray-200 transition">
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DiseasePage;
