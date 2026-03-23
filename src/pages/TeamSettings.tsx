import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAppStore } from '../store/useAppStore';
import { ChevronLeft } from 'lucide-react';

export function TeamSettings() {
  const { teamId } = useParams<{ teamId: string }>();
  const navigate = useNavigate();
  const teams = useAppStore((s) => s.teams);
  const updateTeam = useAppStore((s) => s.updateTeam);

  const team = teams.find((t) => t.id === teamId);
  const [name, setName] = useState(team?.name ?? '');
  const [settings, setSettings] = useState(team?.settings ?? {
    subAlertMinutes: 6, subAlertEnabled: true,
    halfDurationMinutes: 35, numHalves: 2, maxOnPitch: 11,
  });
  const [seasonStart, setSeasonStart] = useState(team?.seasonStartDate ?? '');

  if (!team) return null;

  const save = () => {
    if (!teamId) return;
    updateTeam(teamId, { name, settings, seasonStartDate: seasonStart });
    navigate(`/team/${teamId}`);
  };

  const update = (key: keyof typeof settings, value: number | boolean) =>
    setSettings((s) => ({ ...s, [key]: value }));

  return (
    <div className="flex flex-col min-h-screen bg-gray-950">
      <div className="flex items-center justify-between px-3 py-3 bg-slate-900 border-b border-slate-800">
        <button onClick={() => navigate(`/team/${teamId}`)} className="p-1.5 rounded-lg hover:bg-slate-800">
          <ChevronLeft size={20} />
        </button>
        <h1 className="text-sm font-bold">Team Settings</h1>
        <div className="w-8" />
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* Team name */}
        <div className="card space-y-2">
          <label className="text-xs font-bold uppercase tracking-widest text-slate-400">Team Name</label>
          <input
            className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2.5 text-white focus:outline-none focus:border-green-500"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        {/* Match settings */}
        <div className="card space-y-4">
          <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400">Match Setup</h2>
          <SettingRow label="Players on pitch">
            <NumberSelect
              value={settings.maxOnPitch}
              options={[5, 6, 7, 8, 9, 10, 11]}
              onChange={(v) => update('maxOnPitch', v)}
            />
          </SettingRow>
          <SettingRow label="Number of halves">
            <NumberSelect
              value={settings.numHalves}
              options={[1, 2, 3, 4]}
              onChange={(v) => update('numHalves', v)}
            />
          </SettingRow>
          <SettingRow label="Half duration (mins)">
            <NumberSelect
              value={settings.halfDurationMinutes}
              options={[10, 15, 20, 25, 30, 35, 40, 45]}
              onChange={(v) => update('halfDurationMinutes', v)}
            />
          </SettingRow>
        </div>

        {/* Sub alert */}
        <div className="card space-y-4">
          <h2 className="text-xs font-bold uppercase tracking-widest text-slate-400">Sub Alert</h2>
          <SettingRow label="Enable beep alert">
            <Toggle value={settings.subAlertEnabled} onChange={(v) => update('subAlertEnabled', v)} />
          </SettingRow>
          {settings.subAlertEnabled && (
            <SettingRow label="Alert every (mins)">
              <NumberSelect
                value={settings.subAlertMinutes}
                options={[3, 4, 5, 6, 7, 8, 10, 12, 15]}
                onChange={(v) => update('subAlertMinutes', v)}
              />
            </SettingRow>
          )}
        </div>

        {/* Season */}
        <div className="card space-y-2">
          <label className="text-xs font-bold uppercase tracking-widest text-slate-400">Season Start Date</label>
          <input
            type="date"
            className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2.5 text-white focus:outline-none focus:border-green-500"
            value={seasonStart}
            onChange={(e) => setSeasonStart(e.target.value)}
          />
        </div>

        {/* Subscription */}
        <button
          onClick={() => navigate(`/pricing`)}
          className="w-full bg-gradient-to-r from-purple-800 to-blue-800 border border-purple-700 rounded-xl p-4 text-left hover:brightness-110 transition-all"
        >
          <p className="font-bold text-white">Upgrade Plan</p>
          <p className="text-sm text-purple-200 mt-0.5">
            Current: <span className="font-semibold capitalize">{team.subscription}</span>
            {team.subscription === 'free' && ' · Unlock season stats, exports & more'}
          </p>
        </button>

        <button onClick={save} className="btn-primary w-full">Save Settings</button>
      </div>
    </div>
  );
}

function SettingRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-sm text-slate-300">{label}</span>
      {children}
    </div>
  );
}

function NumberSelect({ value, options, onChange }: {
  value: number; options: number[]; onChange: (v: number) => void;
}) {
  return (
    <div className="flex gap-1 flex-wrap justify-end">
      {options.map((o) => (
        <button
          key={o}
          onClick={() => onChange(o)}
          className={`min-w-[2rem] h-8 px-1.5 rounded-lg text-sm font-bold transition-colors ${
            value === o ? 'bg-green-600 text-white' : 'bg-slate-700 text-slate-300 hover:bg-slate-600'
          }`}
        >
          {o}
        </button>
      ))}
    </div>
  );
}

function Toggle({ value, onChange }: { value: boolean; onChange: (v: boolean) => void }) {
  return (
    <button
      onClick={() => onChange(!value)}
      className={`w-12 h-6 rounded-full transition-colors ${value ? 'bg-green-600' : 'bg-slate-600'}`}
    >
      <div className={`w-5 h-5 bg-white rounded-full transition-transform mx-0.5 ${value ? 'translate-x-6' : 'translate-x-0'}`} />
    </button>
  );
}
