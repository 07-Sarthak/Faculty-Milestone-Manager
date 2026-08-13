import React, { useState, useEffect, useRef } from 'react';
import { useForm } from '../../context/FormContext';
import { Plus, Trash2, Edit3, Sparkles } from 'lucide-react';
import { API_BASE } from '../../api/config';
import MarkingCriteriaBadge from '../../components/MarkingCriteriaBadge';

export default function PartCForm() {
  const { data, saveCategoryII, saveAppraisalScores, fetchData, loading } = useForm();
  
  const isAdmin = data.user?.role === 'ADMIN';
  const hasActivities = data.activities && data.activities.length > 0;

  // Local state for the activity entry form
  const [activityForm, setActivityForm] = useState({
    id: '',
    categoryType: '1',
    activityName: '',
    avgHoursPerWeek: '',
    selfScore: ''
  });

  const [isEditing, setIsEditing] = useState(false);

  // Local state for Category II Self Scores
  const [scores, setScores] = useState({
    cat2_1_self: 0,
    cat2_2_self: 0,
    cat2_3_self: 0,
    cat2_4_self: 0
  });

  const scoreTimeoutRef = useRef(null);

  // Sync scores from FormContext
  useEffect(() => {
    if (data && data.score) {
      setScores({
        cat2_1_self: data.score.cat2_1_self || 0,
        cat2_2_self: data.score.cat2_2_self || 0,
        cat2_3_self: data.score.cat2_3_self || 0,
        cat2_4_self: data.score.cat2_4_self || 0
      });
    }
  }, [data]);

  // Handle score change with debounced save
  const handleScoreChange = (e) => {
    const { name, value } = e.target;
    const floatVal = parseFloat(value) || 0;
    const updatedScores = { ...scores, [name]: floatVal };
    setScores(updatedScores);

    if (scoreTimeoutRef.current) clearTimeout(scoreTimeoutRef.current);
    scoreTimeoutRef.current = setTimeout(() => {
      saveAppraisalScores(updatedScores);
    }, 1000);
  };

  // Self-Evaluation Auto Score Calculator for Category II
  const autoSelfEvaluateScore = () => {
    const calcScore = (type) => {
      const typeActs = (data.activities || []).filter(a => a.categoryType === type);
      const totalClaimed = typeActs.reduce((sum, a) => sum + (a.selfScore || 0), 0);
      return Math.min(15, totalClaimed > 0 ? totalClaimed : 10);
    };

    const newScores = {
      cat2_1_self: calcScore('1'),
      cat2_2_self: calcScore('2'),
      cat2_3_self: calcScore('3'),
      cat2_4_self: calcScore('4')
    };

    setScores(newScores);
    saveAppraisalScores(newScores);
  };

  const handleActivityChange = (e) => {
    const { name, value } = e.target;
    setActivityForm(prev => ({ ...prev, [name]: value }));
  };

  const handleActivitySubmit = async (e) => {
    e.preventDefault();
    if (!activityForm.activityName || !activityForm.selfScore) return;

    await saveCategoryII(
      {
        id: activityForm.id ? parseInt(activityForm.id) : undefined,
        categoryType: activityForm.categoryType,
        activityName: activityForm.activityName,
        avgHoursPerWeek: activityForm.avgHoursPerWeek || '',
        selfScore: parseFloat(activityForm.selfScore) || 0
      },
      null // only saving activity details
    );

    setActivityForm({
      id: '',
      categoryType: '1',
      activityName: '',
      avgHoursPerWeek: '',
      selfScore: ''
    });
    setIsEditing(false);
  };

  const startEdit = (act) => {
    setActivityForm({
      id: act.id,
      categoryType: act.categoryType,
      activityName: act.activityName,
      avgHoursPerWeek: act.avgHoursPerWeek || '',
      selfScore: act.selfScore
    });
    setIsEditing(true);
  };

  const deleteAct = async (id) => {
    if (window.confirm('Delete this activity record?')) {
      try {
        await fetch(`${API_BASE}/api/appraisal/part-c/${id}/delete`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ userId: data.profile?.userId })
        });
        if (typeof fetchData === 'function') fetchData();
        else window.location.reload();
      } catch (err) {
        console.error(err);
      }
    }
  };

  const cancelEdit = () => {
    setActivityForm({
      id: '',
      categoryType: '1',
      activityName: '',
      avgHoursPerWeek: '',
      selfScore: ''
    });
    setIsEditing(false);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <span className="text-gray-500">Loading Category II records...</span>
      </div>
    );
  }

  // Group activities
  const type1Activities = (data.activities || []).filter(a => a.categoryType === '1');
  const type2Activities = (data.activities || []).filter(a => a.categoryType === '2');
  const type3Activities = (data.activities || []).filter(a => a.categoryType === '3');
  const type4Activities = (data.activities || []).filter(a => a.categoryType === '4');

  const totalCat2Self = Object.values(scores).reduce((sum, v) => sum + v, 0);

  const categoriesMeta = [
    { type: '1', title: '1. Extension, Co-curricular & Field-based Activities (NSS, NCC, Sports, etc.)', list: type1Activities },
    { type: '2', title: '2. Contribution to Corporate Life & Management of Dept/Institution', list: type2Activities },
    { type: '3', title: '3. Professional Development Related Activities (Seminars, Memberships, FDPs)', list: type3Activities },
    { type: '4', title: '4. Institutional Governance / Placement Duties / Exam Cells', list: type4Activities }
  ];

  const cat2Criteria = [
    { level: 'Group 1. Extension & Co-Curricular', marks: 'Max 15 Marks', note: 'NSS, NCC, Cultural, Sports, Student Mentoring & Field Activities' },
    { level: 'Group 2. Corporate Life & Management', marks: 'Max 15 Marks', note: 'Committee Memberships, Departmental Incharges & Event Organizing' },
    { level: 'Group 3. Professional Development', marks: 'Max 15 Marks', note: 'Short-term training, professional body memberships & paper reviewing' },
    { level: 'Group 4. Institutional Governance / Exam Cell', marks: 'Max 15 Marks', note: 'Admission Cell, Placement drives, Accreditation (NAAC/NBA) work' }
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6 mt-6">
      {/* 📋 Form Instructions Banner */}
      <div className="bg-orange-50 border-l-4 border-orange-600 p-4 rounded-r-lg shadow-2xs font-sans text-xs text-orange-900 space-y-1">
        <h4 className="font-bold text-sm text-orange-950 flex items-center gap-1.5">
          <span>📋 Form Instructions & Guidelines — Part B Category II</span>
          {hasActivities && (
            <span className="bg-emerald-100 text-emerald-800 text-[11px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
              ✅ Activities Added ({data.activities.length})
            </span>
          )}
        </h4>
        <p>1. Log all co-curricular, extension, corporate life, and institutional governance duties performed during the year.</p>
        <p>2. Maximum allowable score across Category II is capped at 45 marks. Use the <strong>"⚡ Auto-Calculate / Self-Evaluate Score"</strong> button below to calculate scores.</p>
      </div>

      {/* Marking Scheme Badge */}
      <MarkingCriteriaBadge 
        title="Category II: Co-curricular, Extension and Professional Development Related Activities" 
        maxMarks={45} 
        criteriaList={cat2Criteria} 
      />
      {/* 1. Add/Edit Activity Card */}
      <div className="bg-white p-6 shadow-sm border border-gray-300 font-sans rounded-lg">
        <h3 className="text-lg font-bold text-gray-900 border-b pb-2 mb-4">
          {isEditing ? 'Edit Category II Activity' : 'Add Category II Activity'}
        </h3>
        <form onSubmit={handleActivitySubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-gray-600 mb-1">Activity Name / Details *</label>
              <input
                type="text"
                name="activityName"
                value={activityForm.activityName}
                onChange={handleActivityChange}
                required
                placeholder="e.g. Co-ordinated departmental workshop on AI"
                className="w-full border p-2 text-sm rounded outline-none focus:ring-1 focus:ring-red-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Activity Type *</label>
              <select
                name="categoryType"
                value={activityForm.categoryType}
                onChange={handleActivityChange}
                className="w-full border p-2 text-sm rounded outline-none focus:ring-1 focus:ring-red-500 bg-white"
              >
                <option value="1">1. Extension & Co-curricular</option>
                <option value="2">2. Corporate Life & Management</option>
                <option value="3">3. Professional Development</option>
                <option value="4">4. Institutional Governance / Exam Cell</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Avg. Hours per Week (Optional)</label>
              <input
                type="text"
                name="avgHoursPerWeek"
                value={activityForm.avgHoursPerWeek}
                onChange={handleActivityChange}
                placeholder="e.g. 2 hours/week"
                className="w-full border p-2 text-sm rounded outline-none focus:ring-1 focus:ring-red-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Self-Appraisal API Score *</label>
              <input
                type="number"
                name="selfScore"
                value={activityForm.selfScore}
                onChange={handleActivityChange}
                required
                min="0"
                placeholder="e.g. 5"
                className="w-full border p-2 text-sm rounded outline-none focus:ring-1 focus:ring-red-500"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            {isEditing && (
              <button
                type="button"
                onClick={cancelEdit}
                className="border px-4 py-2 text-sm rounded text-gray-600 hover:bg-gray-50"
              >
                Cancel
              </button>
            )}
            <button
              type="submit"
              className="bg-red-600 text-white px-5 py-2 text-sm font-semibold rounded hover:bg-red-700"
            >
              {isEditing ? 'Update Activity' : 'Add Activity'}
            </button>
          </div>
        </form>
      </div>

      {/* 2. Visual Duplicate of Appraisal Table */}
      <div className="bg-white p-8 shadow-sm border border-gray-300 font-serif">
        <div className="text-center space-y-4 mb-6">
          <h3 className="text-lg font-bold text-red-700">
            Part B Category II
          </h3>
          <h4 className="text-md font-bold uppercase underline text-center text-gray-800">
            Category II: Co-curricular, Extension and Professional Development Related Activities
          </h4>
        </div>

        {categoriesMeta.map((cat) => (
          <div key={cat.type} className="mb-6">
            <h5 className="font-bold text-sm border-b pb-1 mb-2 bg-gray-50 p-2 border-black">
              {cat.title}
            </h5>
            <table className="w-full border-collapse border border-black text-sm text-center">
              <thead>
                <tr className="bg-gray-100">
                  <th className="border border-black p-2 w-12">Sr. No</th>
                  <th className="border border-black p-2">Nature of Activity Done</th>
                  <th className="border border-black p-2 w-32">Avg. Hours/Week</th>
                  <th className="border border-black p-2 w-28">API Score Claimed</th>
                  <th className="border border-black p-2 w-24 font-sans text-xs">Actions</th>
                </tr>
              </thead>
              <tbody>
                {cat.list.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="border border-black p-3 text-center text-gray-400 italic">No activities added under this category.</td>
                  </tr>
                ) : (
                  cat.list.map((act, i) => (
                    <tr key={act.id}>
                      <td className="border border-black p-2">{i + 1}</td>
                      <td className="border border-black p-2 text-left font-sans text-xs">{act.activityName}</td>
                      <td className="border border-black p-2">{act.avgHoursPerWeek || '-'}</td>
                      <td className="border border-black p-2 font-bold">{act.selfScore}</td>
                      <td className="border border-black p-1 font-sans">
                        <div className="flex justify-center gap-1">
                          <button onClick={() => startEdit(act)} className="p-1 hover:bg-gray-100 rounded text-amber-600"><Edit3 size={14} /></button>
                          <button onClick={() => deleteAct(act.id)} className="p-1 hover:bg-gray-100 rounded text-red-600"><Trash2 size={14} /></button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        ))}

        {/* 3. Category II Score Allocation Summary Table */}
        <div className="mt-8">
          <div className="flex items-center justify-between border-b pb-1 mb-3 bg-gray-50 p-2 border-black">
            <h5 className="font-bold text-md text-gray-900">Category II Score Summary Panel</h5>
            <button
              type="button"
              onClick={autoSelfEvaluateScore}
              className="bg-orange-700 hover:bg-orange-800 text-white text-xs font-bold px-3 py-1.5 rounded flex items-center gap-1 shadow-sm font-sans"
            >
              <Sparkles size={14} />
              <span>⚡ Auto-Calculate / Self-Evaluate Score</span>
            </button>
          </div>

          <table className="w-full border-collapse border border-black text-sm text-left font-sans">
            <thead>
              <tr className="bg-gray-100 text-center font-serif">
                <th className="border border-black p-2 w-12">Sr. No</th>
                <th className="border border-black p-2">Activity Group</th>
                <th className="border border-black p-2 w-24">Max API Score</th>
                <th className="border border-black p-2 w-32">Self-Appraisal Score</th>
                {isAdmin && <th className="border border-black p-2 w-28">Verified Score (Admin)</th>}
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="border border-black p-2 text-center">1</td>
                <td className="border border-black p-2 font-semibold">Extension & Co-curricular activities</td>
                <td className="border border-black p-2 text-center font-bold">15</td>
                <td className="border border-black p-2 text-center">
                  <input
                    type="number"
                    name="cat2_1_self"
                    value={scores.cat2_1_self}
                    onChange={handleScoreChange}
                    min="0"
                    max="15"
                    className="w-full text-center border p-1 rounded outline-none focus:ring-1 focus:ring-red-500 font-bold"
                  />
                </td>
                {isAdmin && (
                  <td className="border border-black p-2 text-center bg-gray-50 text-gray-500 font-bold">
                    {data.score?.cat2_1_verified || 0}
                  </td>
                )}
              </tr>
              <tr>
                <td className="border border-black p-2 text-center">2</td>
                <td className="border border-black p-2 font-semibold">Corporate Life & Institutional Management</td>
                <td className="border border-black p-2 text-center font-bold">15</td>
                <td className="border border-black p-2 text-center">
                  <input
                    type="number"
                    name="cat2_2_self"
                    value={scores.cat2_2_self}
                    onChange={handleScoreChange}
                    min="0"
                    max="15"
                    className="w-full text-center border p-1 rounded outline-none focus:ring-1 focus:ring-red-500 font-bold"
                  />
                </td>
                {isAdmin && (
                  <td className="border border-black p-2 text-center bg-gray-50 text-gray-500 font-bold">
                    {data.score?.cat2_2_verified || 0}
                  </td>
                )}
              </tr>
              <tr>
                <td className="border border-black p-2 text-center">3</td>
                <td className="border border-black p-2 font-semibold">Professional Development Activities</td>
                <td className="border border-black p-2 text-center font-bold">15</td>
                <td className="border border-black p-2 text-center">
                  <input
                    type="number"
                    name="cat2_3_self"
                    value={scores.cat2_3_self}
                    onChange={handleScoreChange}
                    min="0"
                    max="15"
                    className="w-full text-center border p-1 rounded outline-none focus:ring-1 focus:ring-red-500 font-bold"
                  />
                </td>
                {isAdmin && (
                  <td className="border border-black p-2 text-center bg-gray-50 text-gray-500 font-bold">
                    {data.score?.cat2_3_verified || 0}
                  </td>
                )}
              </tr>
              <tr>
                <td className="border border-black p-2 text-center">4</td>
                <td className="border border-black p-2 font-semibold">Institutional Governance duties / additional loads</td>
                <td className="border border-black p-2 text-center font-bold">15</td>
                <td className="border border-black p-2 text-center">
                  <input
                    type="number"
                    name="cat2_4_self"
                    value={scores.cat2_4_self}
                    onChange={handleScoreChange}
                    min="0"
                    max="15"
                    className="w-full text-center border p-1 rounded outline-none focus:ring-1 focus:ring-red-500 font-bold"
                  />
                </td>
                {isAdmin && (
                  <td className="border border-black p-2 text-center bg-gray-50 text-gray-500 font-bold">
                    {data.score?.cat2_4_verified || 0}
                  </td>
                )}
              </tr>
              <tr className="bg-red-50 border-t-2 border-black font-bold text-red-950">
                <td colSpan="2" className="border border-black p-2 text-right">TOTAL CATEGORY II SCORE (Max 45):</td>
                <td className="border border-black p-2 text-center">45</td>
                <td className="border border-black p-2 text-center text-lg">{totalCat2Self}</td>
                {isAdmin && (
                  <td className="border border-black p-2 text-center text-lg bg-gray-100 text-gray-600">
                    {data.score?.cat2_total_verified || 0}
                  </td>
                )}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
