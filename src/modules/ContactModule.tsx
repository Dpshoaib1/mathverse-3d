import React, { useState } from 'react';
import { MessageCircle, Copy, Check, Send, HelpCircle, User, ExternalLink } from 'lucide-react';
import { ModuleHeader } from '../components/ui/ModuleHeader';
import { GlassCard } from '../components/ui/GlassCard';
import { CREATOR_CREDIT, WHATSAPP_NUMBER, WHATSAPP_URL } from '../utils/cn';

const FAQS = [
  {
    q: 'How do I unfold a 3D solid into its 2D net?',
    a: 'Open the 3D Geometry Lab, choose Cube, Cuboid, Cylinder, Cone, Prism, Pyramid, Tetrahedron, or Octahedron, and click OPEN, UNFOLD, FOLD, EXPLODE, ASSEMBLE, or drag the net slider.',
  },
  {
    q: 'Are all mathematical calculations real?',
    a: 'Yes. Every perimeter, area, surface area, volume, derivative, Riemann integral, matrix determinant/inverse/RREF, and statistic is computed live in your browser using Math.js and exact mathematical formulas.',
  },
  {
    q: 'Is my learning progress saved?',
    a: 'Yes. Your completed topics, XP, quiz history, bookmarked formulas, saved constructions, and settings are automatically saved locally on your device.',
  },
  {
    q: 'How can I get personal help with a math topic?',
    a: `Message Shoaib Khalid directly on WhatsApp at ${WHATSAPP_NUMBER} using the instant launcher on this page.`,
  },
];

export const ContactModule: React.FC = () => {
  const [copied, setCopied] = useState(false);
  const [name, setName] = useState('');
  const [topic, setTopic] = useState('3D Geometry & Nets');
  const [message, setMessage] = useState('');

  const handleCopy = () => {
    navigator.clipboard?.writeText(WHATSAPP_NUMBER).catch(() => {});
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSendWhatsApp = (e: React.FormEvent) => {
    e.preventDefault();
    const text = `Assalam-o-Alaikum Shoaib Khalid!%0AName: ${encodeURIComponent(name || 'Student')}%0ATopic: ${encodeURIComponent(topic)}%0AQuestion: ${encodeURIComponent(message || 'I need help with MathVerse 3D.')}`;
    window.open(`${WHATSAPP_URL}?text=${text}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="space-y-6">
      <ModuleHeader
        badge="Support & Creator Info"
        title="Contact & Help"
        subtitle={`Direct WhatsApp mathematics help and platform support — ${CREATOR_CREDIT}.`}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* WhatsApp Primary Card */}
        <GlassCard className="lg:col-span-5 flex flex-col justify-between space-y-5 border-emerald-500/25">
          <div className="space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center">
              <MessageCircle className="w-6 h-6 text-emerald-400" />
            </div>
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-emerald-300">WhatsApp Help Desk</div>
              <h2 className="font-display text-2xl font-bold text-white mt-1">Need Help? Message Me!</h2>
              <p className="text-sm text-slate-300 mt-2 leading-relaxed">
                Whether you are stuck on a geometry net, matrix determinant, calculus integral, or want to suggest a new feature in MATHVERSE 3D, feel free to contact directly on WhatsApp.
              </p>
            </div>

            <div className="rounded-xl bg-space-950/80 border border-emerald-500/30 p-4 flex items-center justify-between gap-3">
              <div>
                <div className="text-[11px] text-slate-400">WhatsApp Number</div>
                <div className="font-mono text-xl font-bold text-emerald-300 tracking-wide">{WHATSAPP_NUMBER}</div>
              </div>
              <button
                type="button"
                id="copy-whatsapp-btn"
                onClick={handleCopy}
                className="mv-btn-ghost text-xs py-2 px-3"
              >
                {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>

            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-space-950 bg-gradient-to-r from-emerald-400 to-teal-400 hover:from-emerald-300 hover:to-teal-300 transition-all shadow-lg shadow-emerald-500/20"
            >
              <MessageCircle className="w-4.5 h-4.5" /> Open WhatsApp Chat <ExternalLink className="w-3.5 h-3.5" />
            </a>
          </div>

          <div className="pt-4 border-t border-slate-700/35 flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-400 to-indigo-500 flex items-center justify-center shrink-0">
              <User className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="font-display font-bold text-sm text-white">Shoaib Khalid</div>
              <div className="text-xs text-cyan-300 font-medium">{CREATOR_CREDIT}</div>
            </div>
          </div>
        </GlassCard>

        {/* Message Composer */}
        <GlassCard className="lg:col-span-7">
          <h3 className="font-display text-lg font-semibold text-white mb-1">Send a Quick Help Message</h3>
          <p className="text-xs text-slate-400 mb-4">Compose your math question and launch WhatsApp pre-filled with the details.</p>

          <form onSubmit={handleSendWhatsApp} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-300">Your Name</label>
                <input
                  type="text"
                  className="mv-input"
                  placeholder="e.g. Ayesha / Ali"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-slate-300">Math Topic / Lab</label>
                <select
                  className="mv-input"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                >
                  {[
                    '3D Geometry & Nets',
                    '2D Geometry',
                    'Trigonometry',
                    'Graphing Calculator',
                    'Matrices & Determinants',
                    'Algebra & Equations',
                    'Number Systems',
                    'Statistics & Probability',
                    'Calculus',
                    'Quizzes / App Feedback',
                  ].map((t) => (
                    <option key={t} value={t} className="bg-space-900">{t}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-medium text-slate-300">Your Question or Feedback</label>
              <textarea
                rows={4}
                className="mv-input resize-none"
                placeholder="Describe the formula, shape, or problem you need help with..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
              />
            </div>

            <button type="submit" className="mv-btn-primary">
              <Send className="w-4 h-4" /> Send via WhatsApp ({WHATSAPP_NUMBER})
            </button>
          </form>
        </GlassCard>
      </div>

      {/* FAQ */}
      <GlassCard>
        <div className="flex items-center gap-2 mb-4">
          <HelpCircle className="w-4.5 h-4.5 text-cyan-400" />
          <h3 className="font-display text-lg font-semibold text-white">Frequently Asked Questions</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {FAQS.map((f) => (
            <div key={f.q} className="rounded-xl bg-space-950/60 border border-slate-700/35 p-4 space-y-1.5">
              <div className="text-sm font-semibold text-white">{f.q}</div>
              <p className="text-xs text-slate-400 leading-relaxed">{f.a}</p>
            </div>
          ))}
        </div>
      </GlassCard>
    </div>
  );
};
