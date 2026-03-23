import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAppStore } from '../store/useAppStore';
import { Check, ChevronLeft, Zap } from 'lucide-react';
import type { SubscriptionTier } from '../types';

const plans: {
  tier: SubscriptionTier;
  name: string;
  price: string;
  period: string;
  color: string;
  badge?: string;
  features: string[];
  cta: string;
}[] = [
  {
    tier: 'free',
    name: 'Free',
    price: '£0',
    period: 'forever',
    color: 'border-slate-700',
    features: [
      '1 team',
      'Up to 15 players',
      'Live match tracker',
      'Drag & drop subs',
      'Green / Yellow / Red cards',
      'Basic match summary',
      'Sub alert timer',
    ],
    cta: 'Current plan',
  },
  {
    tier: 'coach',
    name: 'Coach',
    price: '£2.99',
    period: '/ month',
    color: 'border-green-600',
    badge: 'Most Popular',
    features: [
      'Everything in Free',
      'Unlimited teams',
      'Season & monthly stats',
      'Playing time fairness chart',
      'Full match history',
      'Export match report (PDF)',
      'Custom sub alert intervals',
      'Up to 30 players per team',
    ],
    cta: 'Upgrade to Coach',
  },
  {
    tier: 'club',
    name: 'Club',
    price: '£9.99',
    period: '/ month',
    color: 'border-purple-600',
    badge: 'For Clubs',
    features: [
      'Everything in Coach',
      'Multiple coaches per team',
      'Club-wide dashboard',
      'All age groups & squads',
      'Fixture scheduler',
      'Parent-facing app (read-only)',
      'Priority support',
    ],
    cta: 'Upgrade to Club',
  },
];

export function PricingPage() {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const teamId = params.get('teamId');
  const teams = useAppStore((s) => s.teams);
  const setSubscription = useAppStore((s) => s.setSubscription);

  const team = teamId ? teams.find((t) => t.id === teamId) : teams[0];

  const handleSelect = (tier: SubscriptionTier) => {
    if (!team) return;
    if (tier === 'free') {
      setSubscription(team.id, 'free');
      navigate(-1);
      return;
    }
    // In production, trigger Stripe checkout here.
    // For demo, we just activate:
    setSubscription(team.id, tier);
    navigate(-1);
  };

  return (
    <div className="flex flex-col min-h-screen bg-gray-950">
      <div className="flex items-center justify-between px-3 py-3 bg-slate-900 border-b border-slate-800">
        <button onClick={() => navigate(-1)} className="p-1.5 rounded-lg hover:bg-slate-800">
          <ChevronLeft size={20} />
        </button>
        <h1 className="text-sm font-bold">Choose a Plan</h1>
        <div className="w-8" />
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        <div className="text-center py-4">
          <Zap size={32} className="mx-auto text-green-400 mb-2" />
          <h2 className="text-2xl font-black text-white">SubTracker Pro</h2>
          <p className="text-slate-400 text-sm mt-1">
            The fairness tool for grassroots hockey coaches
          </p>
        </div>

        {plans.map((plan) => {
          const isCurrent = team?.subscription === plan.tier;
          return (
            <div
              key={plan.tier}
              className={`border-2 ${plan.color} rounded-2xl p-5 relative ${
                isCurrent ? 'bg-slate-800/40' : 'bg-slate-900'
              }`}
            >
              {plan.badge && (
                <span className="absolute -top-3 left-4 bg-green-600 text-white text-xs font-bold px-3 py-1 rounded-full">
                  {plan.badge}
                </span>
              )}
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="text-xl font-black text-white">{plan.name}</h3>
                  <div className="flex items-baseline gap-1">
                    <span className="text-3xl font-black text-white">{plan.price}</span>
                    <span className="text-slate-400 text-sm">{plan.period}</span>
                  </div>
                </div>
                {isCurrent && (
                  <span className="bg-green-700/40 text-green-400 text-xs font-bold px-2 py-1 rounded-full border border-green-700/60">
                    Active
                  </span>
                )}
              </div>
              <ul className="space-y-2 mb-4">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-center gap-2 text-sm text-slate-300">
                    <Check size={14} className="text-green-400 shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>
              <button
                onClick={() => handleSelect(plan.tier)}
                disabled={isCurrent}
                className={`w-full py-3 rounded-xl font-bold text-sm transition-all ${
                  isCurrent
                    ? 'bg-slate-700 text-slate-400 cursor-not-allowed'
                    : plan.tier === 'club'
                    ? 'bg-gradient-to-r from-purple-600 to-blue-600 hover:brightness-110 text-white'
                    : 'btn-primary'
                }`}
              >
                {isCurrent ? 'Current Plan' : plan.cta}
              </button>
            </div>
          );
        })}

        <p className="text-center text-xs text-slate-600 pb-4">
          Cancel anytime · Secure payment via Stripe
        </p>
      </div>
    </div>
  );
}
