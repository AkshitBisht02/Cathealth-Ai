import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Activity, Flame, Beef, ChevronRight, Loader2 } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import PageLayout from '../../components/layout/PageLayout';
import { scansApi } from '../../api/scans';
import { useAuth } from '../../context/AuthContext';

const statusConfig = {
  excellent: { label: 'Excellent', color: '#10B981', bg: '#D1FAE5', ring: '#6EE7B7' },
  good: { label: 'Good', color: '#3B82F6', bg: '#DBEAFE', ring: '#93C5FD' },
  monitor: { label: 'Monitor', color: '#F59E0B', bg: '#FEF3C7', ring: '#FCD34D' },
  critical: { label: 'Critical', color: '#EF4444', bg: '#FEE2E2', ring: '#FCA5A5' },
};

function Slider({ label, value, onChange, min, max, step, unit, icon: Icon }) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div className="space-y-3">
      <div className="flex justify-between items-center">
        <div className="flex items-center gap-2 text-sm font-medium text-brand-mid">
          <Icon size={14} className="text-brand-primary" />
          {label}
        </div>
        <span className="font-mono text-lg font-semibold text-brand-dark">
          {typeof value === 'number' && !Number.isInteger(value) ? value.toFixed(1) : value}
          <span className="text-sm font-normal text-brand-muted ml-1">{unit}</span>
        </span>
      </div>
      <div className="relative h-2 bg-gray-200 rounded-full">
        <div
          className="absolute top-0 left-0 h-2 rounded-full bg-brand-primary transition-all duration-150"
          style={{ width: `${pct}%` }}
        />
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={e => onChange(parseFloat(e.target.value))}
          className="absolute inset-0 w-full opacity-0 cursor-pointer h-2"
        />
        <div
          className="absolute top-1/2 -translate-y-1/2 w-5 h-5 bg-white border-2 border-brand-primary rounded-full shadow-md transition-all duration-150 pointer-events-none"
          style={{ left: `calc(${pct}% - 10px)` }}
        />
      </div>
      <div className="flex justify-between text-xs text-brand-muted">
        <span>{min}{unit}</span>
        <span>{max}{unit}</span>
      </div>
    </div>
  );
}

function RadialGauge({ score, status }) {
  const cfg = statusConfig[status] || statusConfig.good;
  const radius = 70;
  const circumference = 2 * Math.PI * radius;
  const dash = (score / 100) * circumference;

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-48 h-48">
        <svg viewBox="0 0 160 160" className="w-full h-full -rotate-90">
          <circle cx="80" cy="80" r={radius} fill="none" stroke="#F3F4F6" strokeWidth="14" />
          <motion.circle
            cx="80" cy="80" r={radius}
            fill="none"
            stroke={cfg.color}
            strokeWidth="14"
            strokeLinecap="round"
            initial={{ strokeDasharray: `0 ${circumference}` }}
            animate={{ strokeDasharray: `${dash} ${circumference}` }}
            transition={{ duration: 1.2, ease: 'easeOut' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <motion.span
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.4 }}
            className="font-display text-5xl font-semibold"
            style={{ color: cfg.color }}
          >
            {score}
          </motion.span>
          <span className="text-xs text-brand-muted font-medium">Health Score</span>
        </div>
      </div>
      <div
        className="mt-2 px-4 py-1.5 rounded-full text-sm font-semibold"
        style={{ background: cfg.bg, color: cfg.color }}
      >
        {cfg.label}
      </div>
    </div>
  );
}

export default function VitalScan() {
  const { user } = useAuth();
  const [age, setAge] = useState(24);
  const [weight, setWeight] = useState(4.2);
  const [temp, setTemp] = useState(38.6);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) {
      scansApi.getHistory().then(({ data }) => {
        setHistory(data.results?.map(s => ({
          date: new Date(s.created_at).toLocaleDateString('en', { month: 'short', day: 'numeric' }),
          score: s.health_score,
        })).reverse() || []);
      }).catch(() => {});
    }
  }, [user, result]);

  const handleScan = async () => {
    setError('');
    setLoading(true);
    try {
      const { data } = await scansApi.analyze({ age, weight, temperature: temp });
      setResult(data);
    } catch (err) {
      setError(err.response?.data?.detail || 'Scan failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageLayout>
      <div className="max-w-6xl mx-auto px-6 py-12">
        {/* Header */}
        <div className="mb-10">
          <div className="flex items-center gap-2 text-brand-primary text-sm font-semibold mb-2">
            <Activity size={15} /> VitalScan
          </div>
          <h1 className="font-display text-4xl font-semibold text-brand-dark mb-2">
            Health Assessment
          </h1>
          <p className="text-brand-muted">Adjust your cat's vitals below and run a real-time AI health scan.</p>
        </div>

        <div className="grid lg:grid-cols-[1fr_420px] gap-8">
          {/* Input panel */}
          <div className="space-y-6">
            <div className="card space-y-8">
              <h2 className="font-semibold text-brand-dark">Cat Vitals</h2>
              <Slider label="Age" value={age} onChange={setAge} min={1} max={200} step={1} unit=" mo" icon={Activity} />
              <Slider label="Weight" value={weight} onChange={setWeight} min={0.5} max={12} step={0.1} unit=" kg" icon={Beef} />
              <Slider label="Temperature" value={temp} onChange={setTemp} min={35} max={42} step={0.1} unit="°C" icon={Flame} />
              {error && <p className="text-red-500 text-sm">{error}</p>}
              <button onClick={handleScan} disabled={loading} className="btn-primary w-full justify-center py-4 rounded-xl">
                {loading ? (
                  <span className="flex items-center gap-2">
                    <Loader2 size={16} className="animate-spin" /> Analyzing…
                  </span>
                ) : (
                  <span className="flex items-center gap-2">Run VitalScan <ChevronRight size={16} /></span>
                )}
              </button>
            </div>

            {/* History chart */}
            {history.length > 1 && (
              <div className="card">
                <h3 className="font-semibold text-brand-dark mb-4">Score History</h3>
                <ResponsiveContainer width="100%" height={160}>
                  <LineChart data={history}>
                    <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
                    <YAxis domain={[0, 100]} tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
                    <Tooltip
                      contentStyle={{ borderRadius: 10, border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.08)', fontSize: 12 }}
                      formatter={v => [`${v}`, 'Score']}
                    />
                    <Line type="monotone" dataKey="score" stroke="#FF8C61" strokeWidth={2.5} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          {/* Results panel */}
          <AnimatePresence mode="wait">
            {result ? (
              <motion.div
                key="result"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="space-y-5"
              >
                <div className="card text-center">
                  <RadialGauge score={result.health_score} status={result.health_status} />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="card">
                    <div className="text-xs text-brand-muted mb-1">Daily Calories</div>
                    <div className="font-display text-2xl font-semibold text-brand-dark">{result.rer_calories}</div>
                    <div className="text-xs text-brand-muted">kcal/day (RER)</div>
                  </div>
                  <div className="card">
                    <div className="text-xs text-brand-muted mb-1">Protein</div>
                    <div className="font-display text-2xl font-semibold text-brand-dark">{result.protein_requirement}g</div>
                    <div className="text-xs text-brand-muted">per day</div>
                  </div>
                </div>

                <div className="card">
                  <h3 className="font-semibold text-brand-dark text-sm mb-3">Meal Recommendations</h3>
                  <div className="flex flex-wrap gap-2">
                    {result.meal_recommendations.map(tag => (
                      <span key={tag} className="px-3 py-1.5 bg-brand-primary/8 text-brand-primary rounded-lg text-xs font-semibold">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div key="empty" className="card flex flex-col items-center justify-center py-20 text-center">
                <div className="text-5xl mb-4">🐾</div>
                <h3 className="font-semibold text-brand-dark mb-2">Ready to scan</h3>
                <p className="text-brand-muted text-sm">Adjust the sliders and click Run VitalScan to get your cat's health score.</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </PageLayout>
  );
}
