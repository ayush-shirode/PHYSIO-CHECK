import React, { useState } from 'react';
import {
  Sparkles, ChevronRight, AlertTriangle, CheckCircle2,
  Target, ShieldAlert, TrendingUp, X, Loader2
} from 'lucide-react';
import { apiFetch } from '../api';

interface Patient {
  _id: string;
  name: string;
  email: string;
}

interface Recommendation {
  recommendedExerciseTypes: string[];
  focusJoints: string[];
  avoidJoints: string[];
  recommendedIntensity: 'low' | 'medium' | 'high';
  recommendedSets: number;
  recommendedReps: number;
  recoveryStage: string;
  clinicalNotes: string;
  contraindications: string[];
  progressionTips: string;
}

interface Props {
  patients: Patient[];
  onProceed: (patientId: string, patientName: string) => void;
  onSkip: () => void;
}

export default function RecommendationModal({ patients, onProceed, onSkip }: Props) {
  const [selectedPatientId, setSelectedPatientId] = useState('');
  const [recommendation, setRecommendation] = useState<Recommendation | null>(null);
  const [patientName, setPatientName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const selectedPatient = patients.find((p) => p._id === selectedPatientId);

  const handleGenerate = async () => {
    if (!selectedPatientId) return;

    // Validate it looks like a MongoDB ObjectId (24 hex chars)
    if (!/^[a-f\d]{24}$/i.test(selectedPatientId)) {
      setError(`Invalid patient selection. Got: "${selectedPatientId}". Please refresh and try again.`);
      return;
    }

    setLoading(true);
    setError('');
    setRecommendation(null);

    try {
      const profile = await apiFetch(`/doctor/patient/${selectedPatientId}/profile`);
      setPatientName(profile.name || selectedPatient?.name || 'Patient');

      const data = await apiFetch(`/ai/exercise-recommendation`, {
        method: 'POST',
        body: JSON.stringify({
          patientId: selectedPatientId,
          condition: profile.condition,
          affectedArea: profile.affectedArea,
          injuryDate: profile.injuryDate,
          patientName: profile.name,
        }),
      });
      setRecommendation(data.recommendation as Recommendation);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Something went wrong. Please try again.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const intensityColor = {
    low: { bg: 'bg-green-50', text: 'text-green-700', border: 'border-green-200' },
    medium: { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200' },
    high: { bg: 'bg-red-50', text: 'text-red-700', border: 'border-red-200' },
  };

  return (
    <div className="fixed inset-0 z-[100] bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-4xl max-h-[92vh] overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl animate-fadeIn">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
              <Sparkles size={18} className="text-indigo-600" />
              AI Exercise Recommendation
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Select a patient to get a clinically-informed recommendation before recording
            </p>
          </div>
          <button onClick={onSkip} className="p-2 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100">
            <X size={18} />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-500 uppercase tracking-wider mb-2">
              Select Patient
            </label>
            <select
              value={selectedPatientId}
              onChange={(e) => {
                setSelectedPatientId(e.target.value);
                setRecommendation(null);
                setError('');
              }}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm text-slate-700 bg-slate-50 focus:outline-none focus:border-[#457B9D] focus:ring-2 focus:ring-[#A8DADC]/30 transition-all"
            >
              <option value="">-- Choose a patient --</option>
              {patients.map((p: any) => {
                const patientId = (p._id || p.id || '').toString();
                return (
                  <option key={patientId} value={patientId}>
                    {p.name} · {p.email}
                  </option>
                );
              })}
            </select>
          </div>

          {!recommendation && (
            <button
              onClick={handleGenerate}
              disabled={!selectedPatientId || loading}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#1D3557] to-[#457B9D] text-white font-semibold text-sm disabled:opacity-60 flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 size={16} className="animate-spin" /> Analysing patient profile...
                </>
              ) : (
                <>
                  <Sparkles size={16} /> Generate AI Recommendation
                </>
              )}
            </button>
          )}

          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-rose-700 text-sm flex items-center gap-2">
              <AlertTriangle size={16} />
              {error}
            </div>
          )}

          {recommendation && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
                  <p className="text-xs uppercase tracking-wider text-slate-500 font-semibold">Recovery Stage</p>
                  <p className="text-sm text-slate-800 font-semibold mt-1">{recommendation.recoveryStage}</p>
                </div>
                <div className={`rounded-xl border p-3 ${intensityColor[recommendation.recommendedIntensity].bg} ${intensityColor[recommendation.recommendedIntensity].border}`}>
                  <p className="text-xs uppercase tracking-wider font-semibold">Intensity</p>
                  <p className={`text-sm font-semibold mt-1 ${intensityColor[recommendation.recommendedIntensity].text}`}>
                    {recommendation.recommendedIntensity} · {recommendation.recommendedSets} sets × {recommendation.recommendedReps} reps
                  </p>
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 p-4">
                <p className="text-sm font-semibold text-slate-900 mb-2 flex items-center gap-2">
                  <Target size={16} className="text-[#457B9D]" /> Recommended Exercise Types
                </p>
                <div className="flex flex-wrap gap-2">
                  {recommendation.recommendedExerciseTypes.map((t, i) => (
                    <span key={`${t}-${i}`} className="px-2.5 py-1 rounded-full text-xs bg-[#A8DADC]/30 text-[#1D3557] font-semibold">{t}</span>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3">
                  <p className="text-sm font-semibold text-emerald-800 mb-1 flex items-center gap-2">
                    <CheckCircle2 size={15} /> Focus On
                  </p>
                  {recommendation.focusJoints.map((j, i) => <p key={`${j}-${i}`} className="text-sm text-emerald-700">· {j}</p>)}
                </div>
                <div className="rounded-xl border border-rose-200 bg-rose-50 p-3">
                  <p className="text-sm font-semibold text-rose-800 mb-1 flex items-center gap-2">
                    <ShieldAlert size={15} /> Avoid
                  </p>
                  {recommendation.avoidJoints.map((j, i) => <p key={`${j}-${i}`} className="text-sm text-rose-700">· {j}</p>)}
                </div>
              </div>

              <div className="rounded-xl border border-slate-200 p-4">
                <p className="text-sm font-semibold text-slate-900 mb-1">Clinical Notes</p>
                <p className="text-sm text-slate-600">{recommendation.clinicalNotes}</p>
              </div>

              {recommendation.contraindications?.length > 0 && (
                <div className="rounded-xl border border-amber-200 bg-amber-50 p-4">
                  <p className="text-sm font-semibold text-amber-800 mb-1">Contraindications</p>
                  {recommendation.contraindications.map((c, i) => <p key={`${c}-${i}`} className="text-sm text-amber-700">· {c}</p>)}
                </div>
              )}

              {recommendation.progressionTips && (
                <div className="rounded-xl border border-indigo-200 bg-indigo-50 p-4">
                  <p className="text-sm font-semibold text-indigo-800 mb-1 flex items-center gap-2">
                    <TrendingUp size={15} /> Progression Tips
                  </p>
                  <p className="text-sm text-indigo-700">{recommendation.progressionTips}</p>
                </div>
              )}

              <button
                onClick={() => onProceed(selectedPatientId, patientName || selectedPatient?.name || 'Patient')}
                className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#1D3557] to-[#457B9D] text-white font-semibold text-sm flex items-center justify-center gap-2 hover:opacity-90 transition-all mt-2"
              >
                Proceed to Record Exercise <ChevronRight size={16} />
              </button>
            </div>
          )}

          <button onClick={onSkip} className="w-full text-sm text-slate-500 hover:text-slate-700 py-1">
            Skip — record exercise without recommendation
          </button>
        </div>
      </div>
    </div>
  );
}
