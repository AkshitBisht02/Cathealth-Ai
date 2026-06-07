import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, useInView } from 'framer-motion';
import { Activity, Eye, Users, ArrowRight, Star, Zap, Shield, ChevronRight } from 'lucide-react';
import PageLayout from '../../components/layout/Navbar';
import Navbar from '../../components/layout/Navbar';

// Animated counter hook
function useCounter(target, duration = 2000) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });

  useEffect(() => {
    if (!inView) return;
    let start = 0;
    const step = target / (duration / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= target) { setCount(target); clearInterval(timer); }
      else setCount(Math.floor(start));
    }, 16);
    return () => clearInterval(timer);
  }, [inView, target, duration]);

  return [count, ref];
}

const metrics = [
  { label: 'Health Scans', value: 48721, suffix: '+' },
  { label: 'Active Users', value: 12450, suffix: '+' },
  { label: 'Community Posts', value: 8932, suffix: '+' },
  { label: 'Accuracy Rate', value: 94, suffix: '%' },
];

const features = [
  {
    icon: Activity,
    name: 'VitalScan',
    tagline: 'Instant health scoring',
    desc: 'Enter age, weight, and temperature. Get a real-time health score, caloric needs, and personalized meal recommendations powered by our Random Forest model.',
    color: '#FF8C61',
    bg: '#FFF5EF',
    href: '/vitalscan',
  },
  {
    icon: Eye,
    name: 'VisionCheck',
    tagline: 'Computer vision analysis',
    desc: 'Upload a photo of your cat. Our MobileNetV2 model analyzes coat density, ocular clarity, symmetry, and body condition in seconds.',
    color: '#2EC4B6',
    bg: '#EEF9F8',
    href: '/visioncheck',
  },
  {
    icon: Users,
    name: 'CatSpace',
    tagline: 'Community & social',
    desc: 'Share moments, explore the community feed, and connect with fellow cat owners. A Pinterest-style gallery built for feline lovers.',
    color: '#7C3AED',
    bg: '#F3F0FF',
    href: '/catspace',
  },
];

const steps = [
  { n: '01', title: 'Create your profile', desc: 'Sign up in seconds — no credit card required.' },
  { n: '02', title: 'Run a health scan', desc: 'Use VitalScan or upload a photo for VisionCheck.' },
  { n: '03', title: 'Get AI insights', desc: 'Receive a detailed health score and actionable recommendations.' },
  { n: '04', title: 'Track & share', desc: 'Monitor trends over time and share your cat\'s journey.' },
];

const testimonials = [
  { name: 'Sarah K.', handle: '@sarahk_cats', text: 'VitalScan flagged that my cat was underweight before our vet even mentioned it. Incredible tool.', rating: 5 },
  { name: 'Marcus T.', handle: '@mr_tuxedo', text: 'VisionCheck\'s coat analysis matched exactly what my groomer said. I\'m genuinely impressed.', rating: 5 },
  { name: 'Priya M.', handle: '@priya_fluffball', text: 'CatSpace is exactly what I needed. Finally a community that takes cat health seriously.', rating: 5 },
];

function MetricCard({ label, value, suffix }) {
  const [count, ref] = useCounter(value);
  return (
    <div ref={ref} className="text-center">
      <div className="font-display text-4xl md:text-5xl font-semibold text-brand-dark mb-1">
        {count.toLocaleString()}{suffix}
      </div>
      <div className="text-sm text-brand-muted font-medium">{label}</div>
    </div>
  );
}

export default function Landing() {
  return (
    <div className="bg-brand-bg">
      <Navbar />

      {/* Hero */}
      <section className="relative pt-32 pb-24 px-6 overflow-hidden">
        {/* Background decoration */}
        <div className="absolute top-20 right-0 w-[600px] h-[600px] bg-brand-primary/5 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-brand-accent/5 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-5xl mx-auto text-center relative">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-primary/10 text-brand-primary text-sm font-semibold mb-8">
              <Zap size={13} /> AI-powered feline health
            </span>

            <h1 className="font-display text-5xl md:text-7xl font-semibold text-brand-dark leading-[1.05] mb-6">
              AI health insights<br />
              <span className="text-shimmer">for every cat</span>
            </h1>

            <p className="text-xl text-brand-mid max-w-2xl mx-auto mb-10 leading-relaxed">
              Instant health scoring, computer vision analysis, and a thriving community —
              all in one platform built for cat owners who care.
            </p>

            <div className="flex items-center justify-center gap-4 flex-wrap">
              <Link to="/vitalscan" className="btn-primary text-base px-8 py-4 rounded-xl shadow-lg shadow-brand-primary/20">
                Start a free scan <ArrowRight size={16} />
              </Link>
              <Link to="/catspace" className="btn-ghost text-base px-8 py-4 rounded-xl">
                Explore community
              </Link>
            </div>
          </motion.div>

          {/* Hero illustration placeholder */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="mt-20 relative"
          >
            <div className="mx-auto max-w-4xl bg-white rounded-3xl border border-gray-100 shadow-2xl shadow-gray-200/60 overflow-hidden">
              <div className="bg-gray-50 border-b border-gray-100 px-6 py-4 flex items-center gap-2">
                <div className="flex gap-1.5">
                  <div className="w-3 h-3 rounded-full bg-red-400" />
                  <div className="w-3 h-3 rounded-full bg-yellow-400" />
                  <div className="w-3 h-3 rounded-full bg-green-400" />
                </div>
                <span className="text-xs text-brand-muted font-mono mx-auto">cathealthai.app/vitalscan</span>
              </div>
              <div className="p-10 grid grid-cols-3 gap-6">
                <div className="col-span-1 space-y-4">
                  {[['Age', '36 months', 'bg-blue-50 text-blue-600'], ['Weight', '4.2 kg', 'bg-green-50 text-green-600'], ['Temp', '38.7°C', 'bg-orange-50 text-orange-600']].map(([label, val, cls]) => (
                    <div key={label} className="bg-gray-50 rounded-xl p-4">
                      <div className="text-xs text-brand-muted mb-1">{label}</div>
                      <div className={`inline-block px-2 py-0.5 rounded-md text-sm font-semibold ${cls}`}>{val}</div>
                    </div>
                  ))}
                </div>
                <div className="col-span-2 flex flex-col items-center justify-center">
                  <div className="relative w-40 h-40">
                    <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
                      <circle cx="60" cy="60" r="50" fill="none" stroke="#F3F4F6" strokeWidth="12" />
                      <circle cx="60" cy="60" r="50" fill="none" stroke="#FF8C61" strokeWidth="12"
                        strokeDasharray={`${2 * Math.PI * 50 * 0.92} ${2 * Math.PI * 50}`}
                        strokeLinecap="round" />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                      <span className="font-display text-4xl font-semibold text-brand-dark">92</span>
                      <span className="text-xs text-brand-muted">Health Score</span>
                    </div>
                  </div>
                  <div className="mt-4 px-4 py-1.5 bg-green-100 text-green-700 rounded-full text-sm font-semibold">
                    ✓ Excellent
                  </div>
                  <div className="mt-4 flex gap-2 flex-wrap justify-center">
                    {['High Protein', 'Hydration Boost', 'Maintenance Diet'].map(t => (
                      <span key={t} className="px-3 py-1 bg-brand-primary/10 text-brand-primary rounded-full text-xs font-medium">{t}</span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Metrics */}
      <section className="py-20 border-y border-gray-100 bg-white">
        <div className="max-w-5xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-10">
          {metrics.map((m) => <MetricCard key={m.label} {...m} />)}
        </div>
      </section>

      {/* Features */}
      <section className="py-28 px-6">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="font-display text-4xl md:text-5xl font-semibold text-brand-dark mb-4">
              Everything your cat needs
            </h2>
            <p className="text-lg text-brand-muted max-w-xl mx-auto">
              Three powerful tools. One unified platform.
            </p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <motion.div
                key={f.name}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                whileHover={{ y: -4, transition: { duration: 0.2 } }}
                className="group card hover:shadow-xl hover:border-gray-200 transition-all duration-300 flex flex-col"
              >
                <div className="w-12 h-12 rounded-2xl flex items-center justify-center mb-5" style={{ background: f.bg }}>
                  <f.icon size={22} style={{ color: f.color }} />
                </div>
                <div className="text-xs font-semibold tracking-widest uppercase mb-2" style={{ color: f.color }}>
                  {f.tagline}
                </div>
                <h3 className="font-display text-2xl font-semibold text-brand-dark mb-3">{f.name}</h3>
                <p className="text-brand-muted text-sm leading-relaxed flex-1">{f.desc}</p>
                <Link
                  to={f.href}
                  className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold transition-all duration-200"
                  style={{ color: f.color }}
                >
                  Try {f.name} <ChevronRight size={14} />
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-28 px-6 bg-brand-dark">
        <div className="max-w-5xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="font-display text-4xl md:text-5xl font-semibold text-white mb-4">
              Up and running in minutes
            </h2>
            <p className="text-gray-400 text-lg max-w-xl mx-auto">No vet degree required.</p>
          </motion.div>
          <div className="grid md:grid-cols-4 gap-6">
            {steps.map((s, i) => (
              <motion.div
                key={s.n}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="relative"
              >
                <div className="font-mono text-brand-primary/40 text-5xl font-bold mb-4">{s.n}</div>
                <h3 className="text-white font-semibold text-lg mb-2">{s.title}</h3>
                <p className="text-gray-400 text-sm leading-relaxed">{s.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-28 px-6">
        <div className="max-w-5xl mx-auto">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="font-display text-4xl font-semibold text-center text-brand-dark mb-14"
          >
            Loved by cat owners
          </motion.h2>
          <div className="grid md:grid-cols-3 gap-6">
            {testimonials.map((t, i) => (
              <motion.div
                key={t.handle}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="card"
              >
                <div className="flex mb-3">
                  {Array.from({ length: t.rating }).map((_, j) => (
                    <Star key={j} size={14} className="text-yellow-400 fill-yellow-400" />
                  ))}
                </div>
                <p className="text-brand-mid text-sm leading-relaxed mb-4">"{t.text}"</p>
                <div>
                  <div className="font-semibold text-brand-dark text-sm">{t.name}</div>
                  <div className="text-brand-muted text-xs">{t.handle}</div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-6">
        <div className="max-w-3xl mx-auto text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="bg-brand-primary rounded-3xl p-12 relative overflow-hidden"
          >
            <div className="absolute -top-10 -right-10 w-40 h-40 bg-white/10 rounded-full" />
            <div className="absolute -bottom-8 -left-8 w-32 h-32 bg-white/10 rounded-full" />
            <h2 className="font-display text-4xl font-semibold text-white mb-4 relative">
              Your cat deserves better care
            </h2>
            <p className="text-white/80 text-lg mb-8 relative">Start your first health scan for free — no signup required.</p>
            <Link to="/vitalscan" className="inline-flex items-center gap-2 bg-white text-brand-primary font-semibold px-8 py-4 rounded-xl hover:bg-gray-50 transition-all duration-200 relative">
              Start scanning now <ArrowRight size={16} />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 py-12 px-6">
        <div className="max-w-6xl mx-auto grid md:grid-cols-4 gap-8">
          <div>
            <div className="font-display font-semibold text-brand-dark mb-3">🐱 CatHealth AI</div>
            <p className="text-sm text-brand-muted leading-relaxed">AI-powered health insights for feline companions worldwide.</p>
          </div>
          {[
            { title: 'Product', links: ['VitalScan', 'VisionCheck', 'CatSpace'] },
            { title: 'Company', links: ['About', 'Blog', 'Careers'] },
            { title: 'Legal', links: ['Privacy', 'Terms', 'Cookies'] },
          ].map(col => (
            <div key={col.title}>
              <div className="font-semibold text-brand-dark text-sm mb-3">{col.title}</div>
              <ul className="space-y-2">
                {col.links.map(l => (
                  <li key={l}><a href="#" className="text-sm text-brand-muted hover:text-brand-dark transition-colors">{l}</a></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="max-w-6xl mx-auto mt-8 pt-8 border-t border-gray-100 text-center text-sm text-brand-muted">
          © 2025 CatHealth AI. Built with ❤️ for cats everywhere.
        </div>
      </footer>
    </div>
  );
}
