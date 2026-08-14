import React from 'react';
import { useForm } from '../context/FormContext';
import { Link } from 'react-router-dom';
import { 
  FileText, 
  BookOpen, 
  Briefcase, 
  Award, 
  CheckCircle, 
  AlertCircle, 
  Calendar, 
  User as UserIcon,
  Activity,
  Layers,
  ChevronRight
} from 'lucide-react';
import ConferenceSuggestions from '../components/ConferenceSuggestions';

export default function Dashboard() {
  const { data, loading } = useForm();

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="flex flex-col items-center space-y-4">
          <div className="w-12 h-12 border-4 border-red-600 border-t-transparent rounded-full animate-spin"></div>
          <span className="text-gray-500 font-medium">Loading Dashboard Data...</span>
        </div>
      </div>
    );
  }

  // Calculate dynamic completeness indicators
  const hasProfile = !!(data.profile && data.profile.name);
  const hasTeaching = !!(data.teachingRecords && data.teachingRecords.length > 0);
  const hasActivities = !!(data.activities && data.activities.length > 0);
  
  const publicationsCount = 
    (data.publications?.length || 0) + 
    (data.bookChapters?.length || 0) + 
    (data.researchProjects?.length || 0) + 
    (data.researchGuidance?.length || 0) + 
    (data.fdpRecords?.length || 0) + 
    (data.papersPresented?.length || 0) + 
    (data.invitedLectures?.length || 0) + 
    (data.awardRecords?.length || 0);
  const hasResearch = publicationsCount > 0;
  
  const hasSummary = !!(data.score && (data.score.grand_total_self > 0 || data.score.hodSigned || data.score.principalSigned));

  const sectionsStatus = [
    { 
      key: 'part-a', 
      label: 'Part A (General Info)', 
      description: 'Personal profile, qualification and promotion records',
      completed: hasProfile, 
      path: '/part-a',
      color: 'blue',
      icon: UserIcon
    },
    { 
      key: 'part-b', 
      label: 'Part B Category I', 
      description: 'Lectures, seminars, tutorials, and practical conducting ratios',
      completed: hasTeaching, 
      path: '/part-b',
      color: 'amber',
      icon: BookOpen
    },
    { 
      key: 'part-c', 
      label: 'Part B Category II', 
      description: 'Co-curricular, extension and professional developments',
      completed: hasActivities, 
      path: '/part-c',
      color: 'orange',
      icon: Briefcase
    },
    { 
      key: 'part-d', 
      label: 'Part B Category III', 
      description: 'Research papers, books, sponsored projects and guidance',
      completed: hasResearch, 
      path: '/part-d',
      color: 'purple',
      icon: Award
    },
    { 
      key: 'part-e', 
      label: 'Summary', 
      description: 'Aggregated API scores, gradings, endorsements and signs',
      completed: hasSummary, 
      path: '/part-e',
      color: 'emerald',
      icon: FileText
    }
  ];

  const completedCount = sectionsStatus.filter(s => s.completed).length;
  const completionPct = completedCount * 20;

  // Chart Data Preparation (Self vs HOD scores)
  const cat1Self = data.score?.cat1_total_self || 0;
  const cat1Ver = data.score?.cat1_total_verified || 0;
  const cat2Self = data.score?.cat2_total_self || 0;
  const cat2Ver = data.score?.cat2_total_verified || 0;
  const cat3Self = data.score?.cat3_total_self || 0;
  const cat3Ver = data.score?.cat3_total_verified || 0;

  const maxScoreVal = Math.max(100, cat1Self, cat1Ver, cat2Self, cat2Ver, cat3Self, cat3Ver);

  // SVG Bar Chart Dimensions & Scaling
  const chartHeight = 140;
  const chartWidth = 320;
  const getBarHeight = (val) => (val / maxScoreVal) * chartHeight;

  const bars = [
    { label: 'Cat I', self: cat1Self, verified: cat1Ver },
    { label: 'Cat II', self: cat2Self, verified: cat2Ver },
    { label: 'Cat III', self: cat3Self, verified: cat3Ver }
  ];

  return (
    <div className="space-y-8 max-w-6xl mx-auto py-4 px-2">
      {/* Top Banner with radial progress matching Login page theme */}
      <div className="bg-gradient-to-br from-slate-900 via-red-950 to-slate-900 rounded-3xl shadow-2xl border border-white/10 text-white p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6 relative overflow-hidden">
        <div className="absolute right-0 bottom-0 top-0 opacity-10 pointer-events-none">
          <svg width="400" height="400" viewBox="0 0 100 100" fill="currentColor">
            <circle cx="50" cy="50" r="40" stroke="white" strokeWidth="2" fill="none" />
            <circle cx="50" cy="50" r="30" stroke="white" strokeWidth="1" fill="none" />
          </svg>
        </div>

        <div className="space-y-3.5 z-10 text-center md:text-left">
          <div className="inline-flex items-center space-x-2 bg-white/10 backdrop-blur-md px-3.5 py-1 rounded-full text-xs font-semibold border border-white/10">
            <Calendar size={14} className="text-red-400" />
            <span>Academic Year: {data.academicYear?.label || '2025-26'}</span>
          </div>
          
          <h2 className="text-2xl md:text-3xl font-extrabold tracking-tight">
            Welcome, {data.profile?.name || 'Faculty Member'}!
          </h2>
          <p className="text-slate-300 max-w-lg text-sm md:text-base leading-relaxed">
            Keep your performance credentials updated to generate institution-standard reports for evaluation. Click on any category card below to fill information.
          </p>
        </div>

        {/* Circular Progress Wheel */}
        <div className="flex items-center space-x-4 bg-white/10 backdrop-blur-md p-4 rounded-2xl z-10 border border-white/10 shadow-lg">
          <div className="relative flex items-center justify-center">
            <svg className="w-24 h-24 transform -rotate-90">
              <circle 
                cx="48" 
                cy="48" 
                r="38" 
                className="text-white/10" 
                strokeWidth="8" 
                stroke="currentColor" 
                fill="transparent" 
              />
              <circle 
                cx="48" 
                cy="48" 
                r="38" 
                className="text-red-500 transition-all duration-700 ease-out" 
                strokeWidth="8" 
                strokeDasharray={2 * Math.PI * 38} 
                strokeDashoffset={2 * Math.PI * 38 * (1 - completionPct / 100)} 
                strokeLinecap="round" 
                stroke="currentColor" 
                fill="transparent" 
              />
            </svg>
            <span className="absolute text-lg font-black text-white">{completionPct}%</span>
          </div>
          <div>
            <div className="text-xs uppercase tracking-wider text-red-400 font-bold">Appraisal status</div>
            <div className="text-lg font-extrabold text-white">{completedCount} of 5 Completed</div>
          </div>
        </div>
      </div>


      {/* Conference & FDP Suggestions — compact (collapsed) on dashboard */}
      <ConferenceSuggestions compact={true} />

      {/* Main Grid: Section Cards (Left) and Score Visuals (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Section: Navigable Appraisal Steps */}
        <div className="lg:col-span-2 space-y-4">
          <h3 className="text-lg font-bold text-gray-800 dark:text-white flex items-center gap-2">
            <Layers size={18} className="text-red-600" />
            Appraisal Milestones
          </h3>

          <div className="grid grid-cols-1 gap-4">
            {sectionsStatus.map((section) => {
              const IconComponent = section.icon;
              return (
                <Link
                  key={section.key}
                  to={section.path}
                  className="flex items-center justify-between p-4 bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 hover:border-red-500 dark:hover:border-red-500 transition-all group"
                >
                  <div className="flex items-start space-x-4">
                    <div className={`p-3 rounded-lg bg-${section.color}-50 text-${section.color}-600 dark:bg-${section.color}-950/30 dark:text-${section.color}-400 mt-0.5`}>
                      <IconComponent size={20} />
                    </div>
                    <div className="space-y-1">
                      <h4 className="font-bold text-gray-900 dark:text-white group-hover:text-red-600 transition-colors">
                        {section.label}
                      </h4>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        {section.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3">
                    {section.completed ? (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-900">
                        <CheckCircle size={12} className="mr-1" /> Complete
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-950/20 dark:text-amber-400 dark:border-amber-900">
                        <AlertCircle size={12} className="mr-1" /> Pending
                      </span>
                    )}
                    <ChevronRight size={18} className="text-gray-400 group-hover:text-red-500 transition-colors" />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

        {/* Right Section: Interactive Charts and Stats */}
        <div className="space-y-6">


          {/* Quick Metrics Statistics */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 space-y-1">
              <span className="text-2xs uppercase tracking-wider text-gray-500 font-bold">Courses Taught</span>
              <div className="text-2xl font-black text-gray-900 dark:text-white">
                {data.teachingRecords?.length || 0}
              </div>
              <p className="text-3xs text-gray-400">Total subjects logged</p>
            </div>
            <div className="bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 space-y-1">
              <span className="text-2xs uppercase tracking-wider text-gray-500 font-bold">Research Contributions</span>
              <div className="text-2xl font-black text-gray-900 dark:text-white">
                {publicationsCount}
              </div>
              <p className="text-3xs text-gray-400">Journals, books & patents</p>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
