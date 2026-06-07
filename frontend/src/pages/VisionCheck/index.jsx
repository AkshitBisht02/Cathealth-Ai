import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, Eye, CheckCircle, AlertTriangle, Loader2, X } from 'lucide-react';
import PageLayout from '../../components/layout/PageLayout';
import { visionApi } from '../../api/vision';

function MetricBar({ label, value, color = '#FF8C61' }) {
  return (
    <div className="space-y-1.5">
      <div className="flex justify-between text-sm">
        <span className="text-brand-mid font-medium">{label}</span>
        <span className="font-semibold text-brand-dark font-mono">{value}%</span>
      </div>
      <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
        <motion.div
          className="h-full rounded-full"
          style={{ background: color }}
          initial={{ width: 0 }}
          animate={{ width: `${value}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        />
      </div>
    </div>
  );
}

function ScanOverlay() {
  return (
    <motion.div
      className="absolute inset-0 flex flex-col items-center justify-center bg-black/40 rounded-2xl z-10"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <div className="relative">
        <div className="w-32 h-32 border-2 border-brand-accent rounded-xl relative">
          <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-brand-accent" />
          <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-brand-accent" />
          <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-brand-accent" />
          <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-brand-accent" />
          <motion.div
            className="absolute left-0 right-0 h-0.5 bg-brand-accent shadow-lg"
            style={{ boxShadow: '0 0 8px #2EC4B6' }}
            animate={{ top: ['5%', '90%', '5%'] }}
            transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
          />
        </div>
      </div>
      <motion.p
        className="text-white text-sm font-semibold mt-4"
        animate={{ opacity: [0.6, 1, 0.6] }}
        transition={{ duration: 1.5, repeat: Infinity }}
      >
        Analyzing image…
      </motion.p>
    </motion.div>
  );
}

export default function VisionCheck() {
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [dragging, setDragging] = useState(false);

  const handleFile = useCallback((file) => {
    if (!file || !file.type.startsWith('image/')) {
      setError('Please upload a JPG, PNG, or WebP image.');
      return;
    }
    setImage(file);
    setPreview(URL.createObjectURL(file));
    setResult(null);
    setError('');
  }, []);

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setDragging(false);
    handleFile(e.dataTransfer.files[0]);
  }, [handleFile]);

  const handleAnalyze = async () => {
    if (!image) return;
    setError('');
    setLoading(true);
    const fd = new FormData();
    fd.append('image', image);
    try {
      const { data } = await visionApi.analyze(fd);
      setResult(data);
    } catch (err) {
      setError(err.response?.data?.error || 'Analysis failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const clear = () => { setImage(null); setPreview(null); setResult(null); setError(''); };

  const predColor = result?.prediction === 'Healthy' ? '#10B981' : '#F59E0B';

  return (
    <PageLayout>
      <div className="max-w-6xl mx-auto px-6 py-12">
        <div className="mb-10">
          <div className="flex items-center gap-2 text-brand-accent text-sm font-semibold mb-2">
            <Eye size={15} /> VisionCheck
          </div>
          <h1 className="font-display text-4xl font-semibold text-brand-dark mb-2">AI Visual Analysis</h1>
          <p className="text-brand-muted">Upload a clear photo of your cat for an instant computer vision health assessment.</p>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Upload zone */}
          <div className="space-y-5">
            <div
              onDragOver={e => { e.preventDefault(); setDragging(true); }}
              onDragLeave={() => setDragging(false)}
              onDrop={handleDrop}
              className={`relative rounded-2xl border-2 border-dashed transition-all duration-200 overflow-hidden ${
                dragging ? 'border-brand-accent bg-brand-accent/5' : 'border-gray-200 hover:border-brand-primary/60'
              }`}
              style={{ minHeight: 280 }}
            >
              {preview ? (
                <>
                  <img src={preview} alt="Cat preview" className="w-full h-72 object-cover" />
                  {loading && <ScanOverlay />}
                  {!loading && (
                    <button
                      onClick={clear}
                      className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm p-1.5 rounded-lg shadow hover:bg-white transition-colors"
                    >
                      <X size={14} className="text-brand-mid" />
                    </button>
                  )}
                </>
              ) : (
                <label className="flex flex-col items-center justify-center h-72 cursor-pointer gap-4 p-8">
                  <div className="w-16 h-16 rounded-2xl bg-brand-accent/10 flex items-center justify-center">
                    <Upload size={24} className="text-brand-accent" />
                  </div>
                  <div className="text-center">
                    <p className="font-semibold text-brand-dark text-sm">Drop your photo here</p>
                    <p className="text-brand-muted text-xs mt-1">or click to browse — JPG, PNG, WebP</p>
                  </div>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={e => handleFile(e.target.files[0])}
                  />
                </label>
              )}
            </div>

            {/* Tips */}
            <div className="card bg-amber-50 border-amber-100">
              <h4 className="text-sm font-semibold text-amber-800 mb-3">Tips for best results</h4>
              <ul className="space-y-1.5">
                {[
                  '📷 Well-lit, clear photo of your cat',
                  '👁️ Ensure eyes and coat are visible',
                  '📐 Full body shot works best',
                  '🚫 Avoid blurry or dark images',
                ].map(t => <li key={t} className="text-xs text-amber-700">{t}</li>)}
              </ul>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-xl flex items-center gap-2">
                <AlertTriangle size={14} /> {error}
              </div>
            )}

            <button
              onClick={handleAnalyze}
              disabled={!image || loading}
              className="btn-primary w-full justify-center py-4 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed"
              style={{ background: image ? undefined : '#E5E7EB', color: image ? undefined : '#9CA3AF' }}
            >
              {loading ? (
                <span className="flex items-center gap-2"><Loader2 size={16} className="animate-spin" /> Scanning…</span>
              ) : (
                <span className="flex items-center gap-2"><Eye size={16} /> Run VisionCheck</span>
              )}
            </button>
          </div>

          {/* Results */}
          <AnimatePresence mode="wait">
            {result ? (
              <motion.div
                key="result"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-5"
              >
                {/* Prediction banner */}
                <div className="card text-center" style={{ borderColor: `${predColor}30`, background: `${predColor}08` }}>
                  <div className="flex items-center justify-center gap-3 mb-2">
                    {result.prediction === 'Healthy' ? (
                      <CheckCircle size={28} style={{ color: predColor }} />
                    ) : (
                      <AlertTriangle size={28} style={{ color: predColor }} />
                    )}
                    <span className="font-display text-2xl font-semibold" style={{ color: predColor }}>
                      {result.prediction}
                    </span>
                  </div>
                  <p className="text-sm text-brand-muted">
                    Analysis confidence: <strong>{result.confidence}%</strong>
                  </p>
                </div>

                {/* Metrics */}
                <div className="card space-y-4">
                  <h3 className="font-semibold text-brand-dark text-sm">Health Indicators</h3>
                  <MetricBar label="Coat Density" value={result.coat_density} color="#FF8C61" />
                  <MetricBar label="Ocular Clarity" value={result.ocular_clarity} color="#2EC4B6" />
                  <MetricBar label="Symmetry" value={result.symmetry} color="#7C3AED" />
                  <MetricBar label="Body Condition" value={result.body_condition} color="#F59E0B" />
                </div>

                {/* Wellness tips */}
                <div className="card">
                  <h3 className="font-semibold text-brand-dark text-sm mb-3">Wellness Suggestions</h3>
                  <ul className="space-y-2">
                    {result.wellness_tips.map((tip, i) => (
                      <li key={i} className="text-sm text-brand-mid flex gap-2">
                        <span className="text-brand-accent mt-0.5 flex-shrink-0">→</span>
                        {tip}
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            ) : (
              <motion.div key="empty" className="card flex flex-col items-center justify-center py-20 text-center">
                <div className="text-5xl mb-4 animate-float">📸</div>
                <h3 className="font-semibold text-brand-dark mb-2">Upload a photo</h3>
                <p className="text-brand-muted text-sm max-w-xs">
                  Our AI will analyze coat, eyes, symmetry, and body condition.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </PageLayout>
  );
}
