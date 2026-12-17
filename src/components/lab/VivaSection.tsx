import React from 'react';
import { ChevronDown, ChevronUp, Eye, EyeOff } from 'lucide-react';
import { VivaQuestion } from '../../types/lab';

interface VivaSectionProps {
  questions: VivaQuestion[];
  revealedIds: string[];
  onToggleReveal: (id: string) => void;
  onRevealAll: (reveal: boolean) => void;
}

export const VivaSection: React.FC<VivaSectionProps> = ({
  questions,
  revealedIds,
  onToggleReveal,
  onRevealAll,
}) => {
  const allRevealed = questions.length > 0 && revealedIds.length >= questions.length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 bg-white border border-slate-200 rounded-xl px-5 py-3.5">
        <div>
          <h4 className="text-sm font-semibold text-slate-900">Viva Voce Examination Prep ({questions.length} Questions)</h4>
          <p className="text-xs text-slate-500">
            Test your conceptual understanding before revealing the model academic answer · {revealedIds.length}/
            {questions.length} reviewed
          </p>
        </div>

        <button
          type="button"
          onClick={() => onRevealAll(!allRevealed)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium bg-slate-900 text-white rounded-md hover:bg-slate-800 whitespace-nowrap"
        >
          {allRevealed ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
          {allRevealed ? 'Hide All Answers' : 'Reveal All Answers'}
        </button>
      </div>

      <div className="divide-y divide-slate-200 bg-white border border-slate-200 rounded-xl overflow-hidden">
        {questions.map((q, idx) => {
          const isRevealed = revealedIds.includes(q.id);
          return (
            <div key={q.id} className="p-4 sm:p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="text-xs text-slate-500">
                    Question {idx + 1} · {q.topic}
                  </div>
                  <p className="text-sm font-medium text-slate-900">{q.question}</p>
                </div>

                <button
                  type="button"
                  onClick={() => onToggleReveal(q.id)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium border border-slate-200 rounded-md text-slate-700 hover:bg-slate-50 shrink-0 whitespace-nowrap"
                >
                  {isRevealed ? (
                    <>
                      <ChevronUp className="w-3.5 h-3.5" /> Hide
                    </>
                  ) : (
                    <>
                      <ChevronDown className="w-3.5 h-3.5" /> Reveal Answer
                    </>
                  )}
                </button>
              </div>

              {isRevealed && (
                <div className="mt-3 p-3.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-700 leading-relaxed">
                  <span className="font-semibold text-teal-800">Model Answer: </span>
                  {q.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
