import React, { useState, useEffect } from 'react';
import { ExternalLink, Calendar, MapPin, Trophy, Zap, ChevronDown, ChevronUp, Globe, Clock, Star, Sparkles } from 'lucide-react';
import axios from 'axios';

import { API_BASE } from '../api/config';

// ─────────────────────────────────────────────────────────────────────────────
// REAL upcoming conferences curated from IEEE, AICTE & official sources (2026)
// ─────────────────────────────────────────────────────────────────────────────
const FALLBACK_CONFERENCES = [
  {
    id: 1,
    name: 'IEEE INDICON 2026',
    fullName: '2026 IEEE India Council International Conference',
    level: 'International',
    organizer: 'IEEE India Council',
    date: 'Dec 18–20, 2026',
    location: 'Sri Sairam Engineering College, Chennai, India',
    deadline: 'Aug 31, 2026',
    deadlineStatus: 'open',
    topics: ['AI & Machine Learning', '6G Networks', 'Signal Processing', 'Cyber-Physical Systems', 'Sustainable Electronics', 'VLSI'],
    apiScore: 15,
    url: 'https://indicon2026.com',
    ieeexplore: true,
    tag: '🔥 HOT',
    tagColor: 'bg-red-100 text-red-700 border-red-200',
  },
  {
    id: 2,
    name: 'IEEE ICEC2NT 2026',
    fullName: 'International Conference on Electronics, Communication & Networking Technologies',
    level: 'International',
    organizer: 'IEEE Pune Section',
    date: 'Sep 3–4, 2026',
    location: 'Pune, Maharashtra, India',
    deadline: 'Camera-Ready: Aug 20, 2026',
    deadlineStatus: 'closing-soon',
    topics: ['Electronics', 'Communication', 'IoT', 'Automation', 'Embedded Systems', 'Networking'],
    apiScore: 15,
    url: 'https://icec2nt.com',
    ieeexplore: true,
    tag: '⚡ Nearby',
    tagColor: 'bg-amber-100 text-amber-700 border-amber-200',
  },
  {
    id: 3,
    name: 'IEEE IEC2T 2026',
    fullName: '1st International Conference on Innovations in Electronics, Communication & Computing Techniques',
    level: 'International',
    organizer: 'AKGEC, Ghaziabad',
    date: 'Sep 9–10, 2026',
    location: 'Ajay Kumar Garg Engineering College, Ghaziabad, UP',
    deadline: 'Check website',
    deadlineStatus: 'open',
    topics: ['Electronics Innovation', 'Computing Techniques', 'Communication Systems', 'AI/ML', 'IoT'],
    apiScore: 15,
    url: 'https://iec2t.akgec.ac.in',
    ieeexplore: true,
    tag: '🌟 New',
    tagColor: 'bg-purple-100 text-purple-700 border-purple-200',
  },
  {
    id: 5,
    name: 'IEEE AESPC 2026',
    fullName: '6th International Conference on Applied Electromagnetics, Signal Processing & Communication',
    level: 'International',
    organizer: 'KIIT University, Bhubaneswar',
    date: 'Dec 11–12, 2026',
    location: 'KIIT University, Bhubaneswar, Odisha, India',
    deadline: 'Check website',
    deadlineStatus: 'open',
    topics: ['Applied Electromagnetics', 'Signal Processing', 'Communication', 'Antenna Design', 'RF Engineering'],
    apiScore: 15,
    url: 'https://aespc.kiit.ac.in',
    ieeexplore: true,
    tag: '🎯 Dec 2026',
    tagColor: 'bg-indigo-100 text-indigo-700 border-indigo-200',
  },
  {
    id: 6,
    name: 'IEEE AIC 2026',
    fullName: '5th World Conference on Applied Intelligence and Computing',
    level: 'International',
    organizer: 'SCRS / Shri Ram Institute of Tech, Jabalpur',
    date: 'Aug 29–30, 2026',
    location: 'Shri Ram Institute of Technology, Jabalpur, MP',
    deadline: 'Check website',
    deadlineStatus: 'open',
    topics: ['Applied Intelligence', 'AI & ML', 'Deep Learning', 'Computer Vision', 'Data Science'],
    apiScore: 15,
    url: 'https://scrs.in/conference/aic2026',
    ieeexplore: true,
    tag: '🤖 AI Focus',
    tagColor: 'bg-cyan-100 text-cyan-700 border-cyan-200',
  },
  {
    id: 7,
    name: 'AICTE ATAL FDP 2026–27',
    fullName: 'AICTE Training & Learning Academy – Online Faculty Development Programmes',
    level: 'National',
    organizer: 'AICTE ATAL Academy',
    date: 'Ongoing – Various Dates 2026–27',
    location: 'Online / Multiple IIT & NIT Venues',
    deadline: 'Rolling Admissions',
    deadlineStatus: 'open',
    topics: ['Deep Learning', '5G & Beyond', 'VLSI Design', 'AI for Communication', 'IoT', 'Embedded Systems'],
    apiScore: 10,
    url: 'https://atalacademy.aicte-india.org',
    ieeexplore: false,
    tag: '✅ FDP',
    tagColor: 'bg-emerald-100 text-emerald-700 border-emerald-200',
  }
];

const DEADLINE_CONFIG = {
  open:          { label: 'Open',          cls: 'bg-emerald-100 text-emerald-700 border border-emerald-300', strip: 'bg-emerald-400' },
  'closing-soon':{ label: 'Closing Soon',  cls: 'bg-amber-100 text-amber-700 border border-amber-300',       strip: 'bg-amber-400' },
  closed:        { label: 'Submissions Closed', cls: 'bg-gray-100 text-gray-500 border border-gray-200',     strip: 'bg-gray-300' }
};

export default function ConferenceSuggestions({ compact = false, onApplyClick }) {
  const [expanded, setExpanded] = useState(!compact);
  const [filter, setFilter] = useState('all'); // all | international | national
  const [conferences, setConferences] = useState(FALLBACK_CONFERENCES);
  const [isAiFiltered, setIsAiFiltered] = useState(true);

  useEffect(() => {
    async function fetchAiConferences() {
      try {
        const res = await axios.get(`${API_BASE}/api/ai/conferences`, { withCredentials: true });
        if (res.data && res.data.success && Array.isArray(res.data.conferences)) {
          setConferences(res.data.conferences);
          setIsAiFiltered(true);
        }
      } catch (err) {
        console.warn('Using client-side available conferences list:', err);
      }
    }
    fetchAiConferences();
  }, []);

  const filtered = conferences.filter(c => {
    if (filter === 'international') return c.level === 'International';
    if (filter === 'national') return c.level === 'National';
    return true;
  });

  const openCount = conferences.length;

  return (
    <div className="bg-gradient-to-r from-[#031b33] via-[#0a2847] to-[#0f3c66] border border-blue-400/20 rounded-2xl shadow-xl overflow-hidden font-sans text-white">

      {/* ── Header ── */}
      <button
        type="button"
        className="w-full flex items-center justify-between px-6 py-4 text-white text-left cursor-pointer border-b border-white/10 hover:bg-white/5 transition-colors"
        onClick={() => setExpanded(e => !e)}
      >
        <div className="flex items-center gap-3.5">
          <div className="p-2.5 bg-blue-600/30 text-blue-300 border border-blue-400/30 rounded-xl shadow-md">
            <Globe size={20} />
          </div>
          <div>
            <h4 className="font-extrabold text-sm tracking-tight flex items-center gap-2 flex-wrap text-white">
              Upcoming Conference &amp; FDP Opportunities
              <span className="bg-[#d4af37]/10 border border-[#d4af37]/60 text-[#fdf0a6] text-[10px] font-bold px-2.5 py-0.5 rounded-full">
                {openCount} Open Now
              </span>
            </h4>
            <p className="text-blue-200/80 text-xs mt-0.5 font-medium">
              Real IEEE &amp; AICTE conferences with official website links — click to apply
            </p>
          </div>
        </div>
        <div className="text-white/70 hover:text-white ml-4 shrink-0 p-1.5 rounded-xl bg-white/10 border border-white/10">
          {expanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
        </div>
      </button>



      {/* ── Body ── */}
      {expanded && (
        <div className="p-5 space-y-4">

          {/* Filter Tabs */}
          <div className="flex flex-wrap gap-2">
            {[
              { key: 'all',           label: `All Open (${openCount})` },
              { key: 'international', label: '🌐 International Conferences' },
              { key: 'national',      label: '🇮🇳 National / FDP' },
            ].map(f => (
              <button
                key={f.key}
                type="button"
                onClick={() => setFilter(f.key)}
                className={`text-xs font-semibold px-3 py-1.5 rounded-full border transition-all ${
                  filter === f.key
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                    : 'bg-white text-gray-600 border-gray-200 hover:border-indigo-300 hover:text-indigo-700'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filtered.map(conf => {
              const dc = DEADLINE_CONFIG[conf.deadlineStatus];
              return (
                <div
                  key={conf.id}
                  className="bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-md hover:border-indigo-300 transition-all group overflow-hidden flex flex-col"
                >
                  {/* Color strip by deadline */}
                  <div className={`h-1 w-full ${dc.strip}`} />

                  <div className="p-4 flex flex-col flex-1 gap-3">

                    {/* Title + badges */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1 min-w-0">
                        <h5 className="font-extrabold text-gray-900 text-sm leading-tight group-hover:text-indigo-700 transition-colors">
                          {conf.name}
                        </h5>
                        <p className="text-[11px] text-gray-500 mt-0.5 leading-snug line-clamp-2">
                          {conf.fullName}
                        </p>
                      </div>
                      <div className="flex flex-col items-end gap-1 shrink-0">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${conf.tagColor}`}>
                          {conf.tag}
                        </span>
                        {conf.ieeexplore && (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                            IEEE Xplore
                          </span>
                        )}
                      </div>
                    </div>

                    {/* Info rows */}
                    <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 text-[11px]">
                      <div className="flex items-center gap-1.5 text-gray-600">
                        <Calendar size={11} className="text-indigo-400 shrink-0" />
                        <span className="font-medium">{conf.date}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Trophy size={11} className="text-yellow-500 shrink-0" />
                        <span className="font-bold text-yellow-700">{conf.level} • +{conf.apiScore} Marks</span>
                      </div>
                      <div className="flex items-start gap-1.5 text-gray-600 col-span-2">
                        <MapPin size={11} className="text-red-400 shrink-0 mt-0.5" />
                        <span className="line-clamp-1">{conf.location}</span>
                      </div>
                      <div className="flex items-center gap-1.5 flex-wrap col-span-2">
                        <Clock size={11} className="text-gray-400 shrink-0" />
                        <span className="text-gray-500">Deadline:</span>
                        <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${dc.cls}`}>
                          {dc.label}
                        </span>
                        <span className="text-gray-400 text-[10px]">{conf.deadline}</span>
                      </div>
                    </div>

                    {/* Topics */}
                    <div className="flex flex-wrap gap-1">
                      {conf.topics.slice(0, 4).map(t => (
                        <span key={t} className="text-[10px] bg-indigo-50 text-indigo-600 px-2 py-0.5 rounded-full border border-indigo-100">
                          {t}
                        </span>
                      ))}
                      {conf.topics.length > 4 && (
                        <span className="text-[10px] bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full">
                          +{conf.topics.length - 4} more
                        </span>
                      )}
                    </div>

                    {/* Actions — pinned to bottom */}
                    <div className="flex items-center gap-2 mt-auto pt-1">
                      <a
                        href={conf.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-1 flex items-center justify-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold py-2 px-3 rounded-lg transition-all shadow-sm"
                        onClick={e => e.stopPropagation()}
                      >
                        <ExternalLink size={12} />
                        Apply / Visit Website
                      </a>
                      {onApplyClick && conf.deadlineStatus !== 'closed' && (
                        <button
                          type="button"
                          onClick={() => onApplyClick(conf)}
                          className="flex items-center justify-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold py-2 px-3 rounded-lg transition-all shadow-sm"
                          title="Pre-fill the conference paper form with this conference"
                        >
                          <Zap size={12} />
                          Use
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Footer */}
          <p className="text-[11px] text-gray-400 text-center flex items-center justify-center gap-1.5 flex-wrap">
            <Star size={11} className="text-yellow-400" />
            Data sourced from IEEE India Council, official conference sites &amp; AICTE portal. Always verify deadlines.
            <a
              href="https://conferences.ieee.org/conferences_events/conferences/search?q=india"
              target="_blank"
              rel="noopener noreferrer"
              className="text-indigo-600 hover:underline font-semibold"
            >
              Browse more on IEEE →
            </a>
          </p>
        </div>
      )}
    </div>
  );
}
