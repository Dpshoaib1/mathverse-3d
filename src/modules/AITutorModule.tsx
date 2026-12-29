import React, { useState } from 'react';
import { Bot, Send, Lightbulb, Sparkles } from 'lucide-react';
import { ModuleHeader } from '../components/ui/ModuleHeader';
import { GlassCard } from '../components/ui/GlassCard';
import { useApp } from '../context/AppContext';
import { evaluate } from 'mathjs';
import { gcdWithSteps, lcm, primeFactors, symbolicDerivative } from '../utils/mathEngine';
import { formatNum } from '../utils/cn';

interface TutorMsg {
  id: string;
  role: 'user' | 'tutor';
  text: string;
  hint?: string;
  steps?: string[];
  mistake?: string;
  practice?: string;
  showSolution?: boolean;
}

/**
 * Modular local tutor reasoning engine.
 * Designed so an external LLM backend API can be plugged in cleanly later
 * without exposing API keys in frontend code.
 */
function generateTutorReply(query: string, gradeLabel: string, level: 'beginner' | 'advanced'): TutorMsg {
  const q = query.trim();
  const lower = q.toLowerCase();

  // Derivative request
  const derivMatch = q.match(/derivative\s+(?:of\s+)?([a-z0-9^+\-*/().\s]+)/i) || q.match(/d\/dx\s*\(?([^)]+)\)?/i);
  if (derivMatch) {
    const expr = derivMatch[1].trim();
    const res = symbolicDerivative(expr);
    if (res) {
      return {
        id: `t-${Date.now()}`,
        role: 'tutor',
        text: `Here is the step-by-step derivative of f(x) = ${expr} (tailored for ${gradeLabel}):`,
        hint: 'Use the power rule d/dx(xⁿ) = n·xⁿ⁻¹ on each polynomial term, and remember constants differentiate to 0.',
        steps: [
          `Identify the expression: f(x) = ${expr}`,
          'Apply linearity: differentiate each term separately.',
          level === 'beginner' ? 'Bring down each exponent in front and subtract 1 from the exponent.' : 'Apply standard differentiation rules (power, chain, product, trig) symbolically.',
          `Simplified derivative: f′(x) = ${res}`,
        ],
        mistake: 'Common mistake: forgetting that the derivative of a constant (like +5) is 0, or leaving the original exponent unchanged.',
        practice: 'Try next: What is the derivative of 5x³ − 2x + 9?',
        showSolution: false,
      };
    }
  }

  // Quadratic solver pattern: e.g. x^2 - 5x + 6 = 0
  if (lower.includes('quadratic') || /\dx\^?2/.test(lower) || /x\^?2/.test(lower)) {
    return {
      id: `t-${Date.now()}`,
      role: 'tutor',
      text: `To solve a quadratic equation ax² + bx + c = 0 at the ${gradeLabel} level:`,
      hint: 'First read off coefficients a, b, and c, then compute the discriminant Δ = b² − 4ac.',
      steps: [
        'Write the equation in standard form ax² + bx + c = 0.',
        'Calculate the discriminant: Δ = b² − 4ac.',
        'If Δ > 0: two distinct real roots. If Δ = 0: one repeated root. If Δ < 0: two complex roots.',
        'Apply the quadratic formula: x = (−b ± √Δ) / (2a).',
      ],
      mistake: 'Common mistake: forgetting the negative sign in (−b) or dividing only √Δ by 2a instead of the entire numerator.',
      practice: 'Try solving x² − 5x + 6 = 0 in the Algebra Lab!',
      showSolution: false,
    };
  }

  // HCF / LCM
  const nums = q.match(/\d+/g)?.map(Number) ?? [];
  if ((lower.includes('lcm') || lower.includes('hcf') || lower.includes('gcd')) && nums.length >= 2) {
    const [a, b] = nums;
    const h = gcdWithSteps(a, b);
    const l = lcm(a, b);
    return {
      id: `t-${Date.now()}`,
      role: 'tutor',
      text: `Finding HCF and LCM of ${a} and ${b}:`,
      hint: 'Prime factorize both numbers, or use the Euclidean division algorithm repeatedly until remainder = 0.',
      steps: [
        `${a} = ${primeFactors(a).join(' × ') || a}`,
        `${b} = ${primeFactors(b).join(' × ') || b}`,
        ...h.steps,
        `HCF(${a}, ${b}) = ${h.gcd},  LCM(${a}, ${b}) = (${a} × ${b}) / ${h.gcd} = ${l}`,
      ],
      mistake: 'Common mistake: mixing up HCF (smaller shared factor) with LCM (larger shared multiple).',
      practice: `Check: does HCF × LCM = ${a} × ${b}? (${h.gcd * l} vs ${a * b})`,
      showSolution: false,
    };
  }

  // Cube / Cylinder / Sphere / Triangle geometry
  if (lower.includes('cube') || lower.includes('unfold') || lower.includes('net')) {
    return {
      id: `t-${Date.now()}`,
      role: 'tutor',
      text: `Understanding a Cube (${gradeLabel} explanation):`,
      hint: 'Imagine cutting a cardboard box flat along its edges so all identical faces lie on the floor.',
      steps: [
        'A cube has 6 congruent square faces, 12 equal edges, and 8 vertices.',
        'Each face has area a × a = a².',
        'Total Surface Area = 6 × a² = 6a².',
        'Volume (space inside) = a × a × a = a³.',
      ],
      mistake: 'Common mistake: confusing perimeter (distance around 1 face) with surface area (sum of all 6 faces).',
      practice: 'Open the 3D Geometry Lab and click UNFOLD on the Cube to inspect all 6 squares!',
      showSolution: false,
    };
  }

  if (lower.includes('sin') || lower.includes('cos') || lower.includes('tan') || lower.includes('trig')) {
    return {
      id: `t-${Date.now()}`,
      role: 'tutor',
      text: `Trigonometry made intuitive (${level} mode):`,
      hint: 'Remember SOH-CAH-TOA relative to angle θ in a right-angled triangle.',
      steps: [
        'sin θ = Opposite / Hypotenuse (y-coordinate on the unit circle).',
        'cos θ = Adjacent / Hypotenuse (x-coordinate on the unit circle).',
        'tan θ = Opposite / Adjacent = sin θ / cos θ (slope of the radius).',
        'Key identity: sin²θ + cos²θ = 1 (Pythagoras on the unit circle!).',
      ],
      mistake: 'Common mistake: swapping Opposite and Adjacent when looking at the other acute angle.',
      practice: 'Try dragging θ in the Trigonometry Lab to verify sin(30°) = 0.5 and tan(45°) = 1.',
      showSolution: false,
    };
  }

  // Direct math evaluation via mathjs
  try {
    const clean = q.replace(/calculate|solve|what is|evaluate|=|\?/gi, '').trim();
    if (clean && /[0-9]/.test(clean)) {
      const val = evaluate(clean);
      if (typeof val === 'number' && Number.isFinite(val)) {
        return {
          id: `t-${Date.now()}`,
          role: 'tutor',
          text: `Evaluated "${clean}" accurately using Math.js:`,
          hint: 'Follow BODMAS / PEMDAS order: Brackets → Exponents → Multiply/Divide → Add/Subtract.',
          steps: [
            `Original expression: ${clean}`,
            'Evaluate powers/roots and parenthesized sub-expressions first.',
            'Complete multiplications and divisions left-to-right, then additions and subtractions.',
            `Final Result: ${formatNum(val, 6)}`,
          ],
          mistake: 'Common mistake: ignoring order of operations (e.g., adding before multiplying).',
          practice: 'Try asking: "derivative of 3x^3 - 4x + 2" or "LCM and HCF of 18 and 24".',
          showSolution: false,
        };
      }
    }
  } catch {
    // Fall through to general guidance
  }

  return {
    id: `t-${Date.now()}`,
    role: 'tutor',
    text: `Great question for ${gradeLabel}! Let’s break "${q}" down systematically.`,
    hint: 'Identify what is given, what is unknown, and which core formula links them together.',
    steps: [
      'Write down every known value with units.',
      'Select the right formula from the Formula Library (e.g., Pythagoras, Quadratic, Determinant, Power Rule).',
      'Substitute carefully and simplify one algebraic line at a time.',
      'Verify reasonableness by plugging your answer back in.',
    ],
    mistake: 'Tip: Never skip writing intermediate steps — sign errors happen most often during mental jumps.',
    practice: 'Try specific prompts like "derivative of x^3 + 2*x", "HCF of 24 and 36", "explain trigonometry", or "25 * 4 + 10".',
    showSolution: false,
  };
}

export const AITutorModule: React.FC = () => {
  const { selectedGrade, settings } = useApp();
  const [level, setLevel] = useState<'beginner' | 'advanced'>('beginner');
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<TutorMsg[]>([
    {
      id: 'welcome',
      role: 'tutor',
      text: 'Welcome to the MATHVERSE 3D Tutor! Ask me any math concept, derivative, HCF/LCM, geometry net, trigonometry, quadratic, or arithmetic expression. I will show a hint first and explain every step clearly.',
    },
  ]);

  const ask = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const userMsg: TutorMsg = { id: `u-${Date.now()}`, role: 'user', text: trimmed };
    const reply = generateTutorReply(trimmed, selectedGrade.toUpperCase(), level);
    if (!settings.showHintsByDefault) reply.showSolution = true;
    setMessages((prev) => [...prev, userMsg, reply]);
    setInput('');
  };

  return (
    <div className="space-y-5">
      <ModuleHeader
        badge="Modular Step-by-Step Engine · Hint-First Pedagogy"
        title="AI Mathematics Tutor"
        subtitle="Never just an unexplained final answer — get hints, graded step-by-step reasoning, common mistake alerts, and practice prompts."
        rightSlot={
          <div className="flex items-center gap-1 bg-space-900 border border-slate-700/45 rounded-xl p-1 text-xs">
            <button type="button" onClick={() => setLevel('beginner')} className={`px-3 py-1 rounded-lg font-medium ${level === 'beginner' ? 'bg-cyan-500 text-space-950 font-semibold' : 'text-slate-400'}`}>Beginner</button>
            <button type="button" onClick={() => setLevel('advanced')} className={`px-3 py-1 rounded-lg font-medium ${level === 'advanced' ? 'bg-cyan-500 text-space-950 font-semibold' : 'text-slate-400'}`}>Advanced</button>
          </div>
        }
      />

      <div className="flex flex-wrap gap-1.5">
        {[
          'derivative of 3*x^3 - 5*x + 2',
          'HCF and LCM of 24 and 36',
          'Explain quadratic formula',
          'How does a cube unfold into a net?',
          'Explain sin cos tan',
          '(12 + 8) * 3 - 5^2',
        ].map((prompt) => (
          <button
            key={prompt}
            type="button"
            onClick={() => ask(prompt)}
            className="px-3 py-1.5 rounded-xl text-xs bg-space-900/75 border border-slate-700/40 text-slate-300 hover:border-cyan-400/50 hover:text-white transition-colors"
          >
            <Sparkles className="w-3 h-3 inline mr-1 text-cyan-400" />
            {prompt}
          </button>
        ))}
      </div>

      <GlassCard className="flex flex-col h-[500px]">
        <div className="flex-1 overflow-y-auto space-y-4 pr-1">
          {messages.map((m) => (
            <div key={m.id} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-2xl rounded-2xl p-4 text-sm space-y-2.5 ${m.role === 'user' ? 'bg-sky-500/20 border border-cyan-400/35 text-white' : 'bg-space-950/80 border border-slate-700/40 text-slate-200'}`}>
                <div className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-wider text-cyan-300">
                  {m.role === 'tutor' && <Bot className="w-3.5 h-3.5" />}
                  {m.role === 'tutor' ? `Tutor · ${level}` : 'You'}
                </div>
                <div className="leading-relaxed">{m.text}</div>
                {m.hint && (
                  <div className="rounded-xl bg-amber-500/10 border border-amber-400/25 p-2.5 text-xs text-amber-200 flex items-start gap-2">
                    <Lightbulb className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
                    <span><strong>Hint:</strong> {m.hint}</span>
                  </div>
                )}
                {m.steps && (
                  <div>
                    {!m.showSolution ? (
                      <button
                        type="button"
                        onClick={() => setMessages((prev) => prev.map((it) => (it.id === m.id ? { ...it, showSolution: true } : it)))}
                        className="mv-btn-ghost text-xs py-1.5 px-3"
                      >
                        Reveal Step-by-Step Solution
                      </button>
                    ) : (
                      <div className="space-y-2">
                        <ol className="list-decimal list-inside space-y-1 text-xs font-mono text-emerald-200 bg-space-900/90 border border-emerald-500/20 rounded-xl p-3">
                          {m.steps.map((s, i) => <li key={i}>{s}</li>)}
                        </ol>
                        {m.mistake && <div className="text-xs text-rose-300">{m.mistake}</div>}
                        {m.practice && <div className="text-xs text-cyan-300">{m.practice}</div>}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        <form onSubmit={(e) => { e.preventDefault(); ask(input); }} className="flex gap-2 pt-3 mt-3 border-t border-slate-700/35">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask a math question or enter an expression (e.g. derivative of x^2 + 3*x)..."
            className="mv-input flex-1"
          />
          <button type="submit" className="mv-btn-primary shrink-0">
            <Send className="w-4 h-4" /> Ask
          </button>
        </form>
      </GlassCard>
    </div>
  );
};
