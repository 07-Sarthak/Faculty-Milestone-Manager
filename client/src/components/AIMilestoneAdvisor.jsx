import React, { useState, useEffect } from 'react';
import { Lightbulb, ExternalLink, Calendar, PlusCircle, ArrowRight, Award, AlertTriangle, Sparkles } from 'lucide-react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

import { API_BASE } from '../api/config';

export default function AIMilestoneAdvisor({ filterType = null, onActionClick = null }) {
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchRecs = async () => {
      try {
        const res = await axios.get(`${API_BASE}/api/ai/recommendations`, { withCredentials: true });
        if (res.data && res.data.recommendations) {
          setRecommendations(res.data.recommendations);
        }
      } catch (err) {
        console.error('Error fetching AI recommendations:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchRecs();
  }, []);

  if (loading) return null;

  const filteredRecs = filterType 
    ? recommendations.filter(r => r.type === filterType)
    : recommendations;

  if (filteredRecs.length === 0) return null;

  return (
    <div className="bg-gradient-to-r from-amber-50 via-orange-50 to-yellow-50 border border-amber-300 rounded-xl p-5 mb-6 font-sans shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-amber-500 text-white rounded-lg shadow-sm">
            <Lightbulb size={20} />
          </div>
          <div>
            <h4 className="text-sm font-extrabold text-amber-950 flex items-center gap-2">
              AI Smart Milestone Recommendations
              <span className="bg-amber-200 text-amber-900 text-[10px] uppercase font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                <Sparkles size={10} /> Smart AI Advisor
              </span>
            </h4>
            <p className="text-xs text-amber-800">
              Personalized reference & suggestions to maximize your appraisal score.
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        {filteredRecs.map((rec) => (
          <div key={rec.id} className="bg-white rounded-lg p-4 border border-amber-200 shadow-xs space-y-3">
            <div className="flex items-start justify-between">
              <div className="space-y-1">
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                  <AlertTriangle size={12} /> {rec.title}
                </span>
                <p className="text-xs text-gray-700 font-medium leading-relaxed pt-1">
                  {rec.message}
                </p>
              </div>
              <span className="text-xs font-black text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full whitespace-nowrap">
                {rec.potentialPoints}
              </span>
            </div>

            {/* Upcoming Event Suggestions */}
            {rec.upcomingEvents && rec.upcomingEvents.length > 0 && (
              <div className="mt-2 pt-2 border-t border-gray-100">
                <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider block mb-1">
                  Recommended Upcoming Opportunities:
                </span>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {rec.upcomingEvents.map((evt, i) => (
                    <div key={i} className="bg-amber-50/50 p-2 rounded border border-amber-100 text-xs">
                      <div className="font-bold text-gray-900 text-[11px]">{evt.name}</div>
                      <div className="flex justify-between items-center text-[10px] text-gray-600 mt-1">
                        <span>📅 {evt.date} ({evt.level})</span>
                        <span className="font-bold text-amber-800">+{evt.marks} Pts</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex justify-between items-center pt-1 border-t border-gray-100">
              <span className="text-[11px] font-semibold text-amber-900 italic">
                💡 Action: {rec.suggestedAction}
              </span>
              <button
                type="button"
                onClick={() => {
                  if (onActionClick) onActionClick(rec);
                  else navigate('/part-d');
                }}
                className="bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold px-3 py-1.5 rounded-md flex items-center space-x-1 transition-all"
              >
                <span>Add Record</span>
                <ArrowRight size={13} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
