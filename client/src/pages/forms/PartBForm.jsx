import React, { useState, useEffect, useRef } from 'react';
import { useForm } from '../../context/FormContext';
import { Plus, Trash2, Edit3, Check, Calculator, Sparkles, CheckCircle2 } from 'lucide-react';
import MarkingCriteriaBadge from '../../components/MarkingCriteriaBadge';

export default function PartBForm() {
  const { data, saveTeachingRecord, deleteTeachingRecord, saveAppraisalScores, loading } = useForm();
  
  const isAdmin = data.user?.role === 'ADMIN';
  const hasTeachingRecords = data.teachingRecords && data.teachingRecords.length > 0;

  // Local state for adding/editing course
  const [courseForm, setCourseForm] = useState({
    id: '',
    subjectCode: '',
    subjectName: '',
    class: '',
    semester: 'I',
    targetLectures: 40,
    lecturesConducted: ''
  });

  const [isEditing, setIsEditing] = useState(false);

  // Local state for Category I Self Scores
  const [scores, setScores] = useState({
    cat1_a_self: 0,
    cat1_b_self: 0,
    cat1_c_self: 0,
    cat1_d_self: 0,
    cat1_e_self: 0,
    cat1_g_self: 0
  });

  const scoreTimeoutRef = useRef(null);

  // Sync scores with database
  useEffect(() => {
    if (data && data.score) {
      setScores({
        cat1_a_self: data.score.cat1_a_self || 0,
        cat1_b_self: data.score.cat1_b_self || 0,
        cat1_c_self: data.score.cat1_c_self || 0,
        cat1_d_self: data.score.cat1_d_self || 0,
        cat1_e_self: data.score.cat1_e_self || 0,
        cat1_g_self: data.score.cat1_g_self || 0
      });
    }
  }, [data]);

  // Handle score changes with auto-save debounce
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

  // Self Evaluation Auto Score Calculator
  const autoSelfEvaluateScore = () => {
    let computedCat1A = 0;
    if (data.teachingRecords && data.teachingRecords.length > 0) {
      const avgPct = data.teachingRecords.reduce((acc, r) => {
        const pct = r.targetLectures ? (r.lecturesConducted / r.targetLectures) * 100 : 0;
        return acc + pct;
      }, 0) / data.teachingRecords.length;

      if (avgPct >= 100) computedCat1A = 70;
      else if (avgPct >= 90) computedCat1A = 60;
      else if (avgPct >= 80) computedCat1A = 50;
      else computedCat1A = 40;
    } else {
      computedCat1A = 50;
    }

    const newScores = {
      cat1_a_self: computedCat1A,
      cat1_b_self: scores.cat1_b_self || 15,
      cat1_c_self: scores.cat1_c_self || 15,
      cat1_d_self: scores.cat1_d_self || 20,
      cat1_e_self: scores.cat1_e_self || 8,
      cat1_g_self: scores.cat1_g_self || 8
    };

    setScores(newScores);
    saveAppraisalScores(newScores);
  };

  const handleCourseChange = (e) => {
    const { name, value } = e.target;
    setCourseForm(prev => ({ ...prev, [name]: value }));
  };

  const handleCourseSubmit = async (e) => {
    e.preventDefault();
    if (!courseForm.subjectName || !courseForm.class || !courseForm.lecturesConducted) return;

    await saveTeachingRecord({
      id: courseForm.id ? parseInt(courseForm.id) : undefined,
      subjectCode: courseForm.subjectCode,
      subjectName: courseForm.subjectName,
      class: courseForm.class,
      semester: courseForm.semester,
      targetLectures: parseInt(courseForm.targetLectures) || 40,
      lecturesConducted: parseInt(courseForm.lecturesConducted) || 0
    });

    setCourseForm({
      id: '',
      subjectCode: '',
      subjectName: '',
      class: '',
      semester: 'I',
      targetLectures: 40,
      lecturesConducted: ''
    });
    setIsEditing(false);
  };

  const startEdit = (course) => {
    setCourseForm({
      id: course.id,
      subjectCode: course.subjectCode || '',
      subjectName: course.subjectName,
      class: course.class,
      semester: course.semester,
      targetLectures: course.targetLectures,
      lecturesConducted: course.lecturesConducted
    });
    setIsEditing(true);
  };

  const cancelEdit = () => {
    setCourseForm({
      id: '',
      subjectCode: '',
      subjectName: '',
      class: '',
      semester: 'I',
      targetLectures: 40,
      lecturesConducted: ''
    });
    setIsEditing(false);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <span className="text-gray-500">Loading teaching records...</span>
      </div>
    );
  }

  const oddSemRecords = data.teachingRecords.filter(r => ['I', 'III', 'V', 'VII'].includes(r.semester));
  const evenSemRecords = data.teachingRecords.filter(r => ['II', 'IV', 'VI', 'VIII'].includes(r.semester));

  const totalCat1Self = Object.keys(scores)
    .filter(k => k !== 'cat1_total_self')
    .reduce((sum, key) => sum + (scores[key] || 0), 0);

  const cat1Criteria = [
    { level: 'a. Direct Teaching Hours', marks: 'Max 70', note: '100% conducted = 70 marks | 90-99% = 60 marks | 80-89% = 50 marks' },
    { level: 'b. Syllabus Enrichment / Prep', marks: 'Max 20', note: 'Preparation of course files, extra reading materials & lab manuals' },
    { level: 'c. Innovative Teaching Methodologies', marks: 'Max 20', note: 'Use of ICT tools, LMS, interactive simulations & flipped classrooms' },
    { level: 'd. Examination Duties', marks: 'Max 25', note: 'Invigilation, internal evaluation & paper setting' },
    { level: 'e. Student Feedback', marks: 'Max 10', note: 'Institute student feedback percentage' },
    { level: 'g. Co-curricular / Field Trips', marks: 'Max 10', note: 'Industrial visits, technical tours & mini-project guidance' }
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6 mt-6">
      {/* 📋 Form Instructions Banner */}
      <div className="bg-amber-50 border-l-4 border-amber-600 p-4 rounded-r-lg shadow-2xs font-sans text-xs text-amber-900 space-y-1">
        <h4 className="font-bold text-sm text-amber-950 flex items-center gap-1.5">
          <span>📋 Form Instructions & Guidelines — Part B Category I</span>
          {hasTeachingRecords && (
            <span className="bg-emerald-100 text-emerald-800 text-[11px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
              ✅ Courses Logged ({data.teachingRecords.length})
            </span>
          )}
        </h4>
        <p>1. Enter each course/subject taught during the odd and even semesters along with target and conducted lecture counts.</p>
        <p>2. Review the marking criteria breakdown below and input your self-appraisal scores. Use the <strong>"⚡ Auto-Calculate / Self Evaluate Score"</strong> button for AI-assisted scoring.</p>
      </div>

      {/* Marking Scheme Badge */}
      <MarkingCriteriaBadge 
        title="Category I: Teaching, Learning and Evaluation Related Activities" 
        maxMarks={155} 
        criteriaList={cat1Criteria} 
      />
      {/* 1. Course Entry Card */}
      <div className="bg-white p-6 shadow-sm border border-gray-300 font-sans rounded-lg">
        <h3 className="text-lg font-bold text-gray-900 border-b pb-2 mb-4">
          {isEditing ? 'Edit Course Record' : 'Add Course / Teaching Record'}
        </h3>
        <form onSubmit={handleCourseSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Subject Code</label>
              <input
                type="text"
                name="subjectCode"
                value={courseForm.subjectCode}
                onChange={handleCourseChange}
                placeholder="e.g. CSC402"
                className="w-full border p-2 text-sm rounded outline-none focus:ring-1 focus:ring-red-500"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-gray-600 mb-1">Subject Name *</label>
              <input
                type="text"
                name="subjectName"
                value={courseForm.subjectName}
                onChange={handleCourseChange}
                required
                placeholder="e.g. Analysis of Algorithms"
                className="w-full border p-2 text-sm rounded outline-none focus:ring-1 focus:ring-red-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Class *</label>
              <input
                type="text"
                name="class"
                value={courseForm.class}
                onChange={handleCourseChange}
                required
                placeholder="e.g. SE CMPN-A"
                className="w-full border p-2 text-sm rounded outline-none focus:ring-1 focus:ring-red-500"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Semester *</label>
              <select
                name="semester"
                value={courseForm.semester}
                onChange={handleCourseChange}
                className="w-full border p-2 text-sm rounded outline-none focus:ring-1 focus:ring-red-500 bg-white"
              >
                <option value="I">Semester I (Odd)</option>
                <option value="II">Semester II (Even)</option>
                <option value="III">Semester III (Odd)</option>
                <option value="IV">Semester IV (Even)</option>
                <option value="V">Semester V (Odd)</option>
                <option value="VI">Semester VI (Even)</option>
                <option value="VII">Semester VII (Odd)</option>
                <option value="VIII">Semester VIII (Even)</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Target</label>
                <input
                  type="number"
                  name="targetLectures"
                  value={courseForm.targetLectures}
                  onChange={handleCourseChange}
                  min="1"
                  className="w-full border p-2 text-sm rounded outline-none focus:ring-1 focus:ring-red-500"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 mb-1">Conducted *</label>
                <input
                  type="number"
                  name="lecturesConducted"
                  value={courseForm.lecturesConducted}
                  onChange={handleCourseChange}
                  required
                  min="0"
                  placeholder="e.g. 42"
                  className="w-full border p-2 text-sm rounded outline-none focus:ring-1 focus:ring-red-500"
                />
              </div>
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
              className="bg-red-600 text-white px-5 py-2 text-sm font-semibold rounded hover:bg-red-700 flex items-center"
            >
              {isEditing ? 'Update Course' : 'Add Course'}
            </button>
          </div>
        </form>
      </div>

      {/* 2. Visual Duplicate of Appraisal Table */}
      <div className="bg-white p-8 shadow-sm border border-gray-300 font-serif">
        <div className="text-center space-y-4 mb-6">
          <h3 className="text-lg font-bold text-red-700">
            Part B Category I
          </h3>
          <h4 className="text-md font-bold uppercase underline text-gray-800">
            Category I: Teaching, Learning and Evaluation Related Activities
          </h4>
        </div>

        {/* Odd Semester Table */}
        <div className="mb-6">
          <h5 className="font-bold text-md border-b pb-1 mb-2 bg-gray-50 p-2 border-black">A. Lectures, Seminars, Tutorials, Practicals, Contact Hours (Odd Semester)</h5>
          <table className="w-full border-collapse border border-black text-sm text-center">
            <thead>
              <tr className="bg-gray-100">
                <th className="border border-black p-2 w-12">Sr. No</th>
                <th className="border border-black p-2">Course Taught (Code & Name)</th>
                <th className="border border-black p-2 w-24">Class</th>
                <th className="border border-black p-2 w-20">Target</th>
                <th className="border border-black p-2 w-20">Conducted</th>
                <th className="border border-black p-2 w-20">% Conducted</th>
                <th className="border border-black p-2 w-24 font-sans text-xs">Actions</th>
              </tr>
            </thead>
            <tbody>
              {oddSemRecords.length === 0 ? (
                <tr>
                  <td colSpan="7" className="border border-black p-4 text-center text-gray-400 italic">No odd semester courses logged.</td>
                </tr>
              ) : (
                oddSemRecords.map((r, i) => {
                  const pct = r.targetLectures ? Math.round((r.lecturesConducted / r.targetLectures) * 100) : 0;
                  return (
                    <tr key={r.id}>
                      <td className="border border-black p-2">{i + 1}</td>
                      <td className="border border-black p-2 text-left font-sans text-xs">
                        <strong>{r.subjectCode || 'N/A'}</strong> - {r.subjectName}
                      </td>
                      <td className="border border-black p-2">{r.class}</td>
                      <td className="border border-black p-2">{r.targetLectures}</td>
                      <td className="border border-black p-2">{r.lecturesConducted}</td>
                      <td className="border border-black p-2 font-bold">{pct}%</td>
                      <td className="border border-black p-1 font-sans">
                        <div className="flex justify-center gap-1">
                          <button onClick={() => startEdit(r)} className="p-1 hover:bg-gray-100 rounded text-amber-600"><Edit3 size={15} /></button>
                          <button onClick={() => deleteTeachingRecord(r.id)} className="p-1 hover:bg-gray-100 rounded text-red-600"><Trash2 size={15} /></button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Even Semester Table */}
        <div className="mb-6">
          <h5 className="font-bold text-md border-b pb-1 mb-2 bg-gray-50 p-2 border-black">B. Lectures, Seminars, Tutorials, Practicals, Contact Hours (Even Semester)</h5>
          <table className="w-full border-collapse border border-black text-sm text-center">
            <thead>
              <tr className="bg-gray-100">
                <th className="border border-black p-2 w-12">Sr. No</th>
                <th className="border border-black p-2">Course Taught (Code & Name)</th>
                <th className="border border-black p-2 w-24">Class</th>
                <th className="border border-black p-2 w-20">Target</th>
                <th className="border border-black p-2 w-20">Conducted</th>
                <th className="border border-black p-2 w-20">% Conducted</th>
                <th className="border border-black p-2 w-24 font-sans text-xs">Actions</th>
              </tr>
            </thead>
            <tbody>
              {evenSemRecords.length === 0 ? (
                <tr>
                  <td colSpan="7" className="border border-black p-4 text-center text-gray-400 italic">No even semester courses logged.</td>
                </tr>
              ) : (
                evenSemRecords.map((r, i) => {
                  const pct = r.targetLectures ? Math.round((r.lecturesConducted / r.targetLectures) * 100) : 0;
                  return (
                    <tr key={r.id}>
                      <td className="border border-black p-2">{i + 1}</td>
                      <td className="border border-black p-2 text-left font-sans text-xs">
                        <strong>{r.subjectCode || 'N/A'}</strong> - {r.subjectName}
                      </td>
                      <td className="border border-black p-2">{r.class}</td>
                      <td className="border border-black p-2">{r.targetLectures}</td>
                      <td className="border border-black p-2">{r.lecturesConducted}</td>
                      <td className="border border-black p-2 font-bold">{pct}%</td>
                      <td className="border border-black p-1 font-sans">
                        <div className="flex justify-center gap-1">
                          <button onClick={() => startEdit(r)} className="p-1 hover:bg-gray-100 rounded text-amber-600"><Edit3 size={15} /></button>
                          <button onClick={() => deleteTeachingRecord(r.id)} className="p-1 hover:bg-gray-100 rounded text-red-600"><Trash2 size={15} /></button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* 3. Category I API Score Summary Table (Self-Appraisal Score Input) */}
        <div>
          <div className="flex items-center justify-between border-b pb-1 mb-3 bg-gray-50 p-2 border-black">
            <h5 className="font-bold text-md text-gray-900">Category I: API Score Allocation Panel</h5>
            <button
              type="button"
              onClick={autoSelfEvaluateScore}
              className="bg-red-700 hover:bg-red-800 text-white text-xs font-bold px-3 py-1.5 rounded flex items-center gap-1 shadow-sm font-sans"
            >
              <Sparkles size={14} />
              <span>⚡ Auto-Calculate / Self-Evaluate Score</span>
            </button>
          </div>

          <table className="w-full border-collapse border border-black text-sm text-left font-sans">
            <thead>
              <tr className="bg-gray-100 text-center font-serif">
                <th className="border border-black p-2 w-12">Sr. No</th>
                <th className="border border-black p-2">Nature of Activity</th>
                <th className="border border-black p-2 w-24">Max API Score</th>
                <th className="border border-black p-2 w-32">Self-Appraisal Score</th>
                {isAdmin && <th className="border border-black p-2 w-28">Verified Score (Admin)</th>}
              </tr>
            </thead>
            <tbody>
              <tr>
                <td className="border border-black p-2 text-center">a</td>
                <td className="border border-black p-2 font-semibold">Direct Teaching Hours (Lectures, tutorials, practicals)</td>
                <td className="border border-black p-2 text-center font-bold">70</td>
                <td className="border border-black p-2 text-center">
                  <input
                    type="number"
                    name="cat1_a_self"
                    value={scores.cat1_a_self}
                    onChange={handleScoreChange}
                    min="0"
                    max="70"
                    className="w-full text-center border p-1 rounded outline-none focus:ring-1 focus:ring-red-500 font-bold"
                  />
                </td>
                {isAdmin && (
                  <td className="border border-black p-2 text-center bg-gray-50 text-gray-500 font-bold">
                    {data.score?.cat1_a_verified || 0}
                  </td>
                )}
              </tr>
              <tr>
                <td className="border border-black p-2 text-center">b</td>
                <td className="border border-black p-2 font-semibold">Preparation/Imparting of knowledge / Syllabus enrichment</td>
                <td className="border border-black p-2 text-center font-bold">20</td>
                <td className="border border-black p-2 text-center">
                  <input
                    type="number"
                    name="cat1_b_self"
                    value={scores.cat1_b_self}
                    onChange={handleScoreChange}
                    min="0"
                    max="20"
                    className="w-full text-center border p-1 rounded outline-none focus:ring-1 focus:ring-red-500 font-bold"
                  />
                </td>
                {isAdmin && (
                  <td className="border border-black p-2 text-center bg-gray-50 text-gray-500 font-bold">
                    {data.score?.cat1_b_verified || 0}
                  </td>
                )}
              </tr>
              <tr>
                <td className="border border-black p-2 text-center">c</td>
                <td className="border border-black p-2 font-semibold">Use of Participatory and Innovative Teaching-Learning Methodologies</td>
                <td className="border border-black p-2 text-center font-bold">20</td>
                <td className="border border-black p-2 text-center">
                  <input
                    type="number"
                    name="cat1_c_self"
                    value={scores.cat1_c_self}
                    onChange={handleScoreChange}
                    min="0"
                    max="20"
                    className="w-full text-center border p-1 rounded outline-none focus:ring-1 focus:ring-red-500 font-bold"
                  />
                </td>
                {isAdmin && (
                  <td className="border border-black p-2 text-center bg-gray-50 text-gray-500 font-bold">
                    {data.score?.cat1_c_verified || 0}
                  </td>
                )}
              </tr>
              <tr>
                <td className="border border-black p-2 text-center">d</td>
                <td className="border border-black p-2 font-semibold">Examination Duties (Invigilation, evaluation, paper setting)</td>
                <td className="border border-black p-2 text-center font-bold">25</td>
                <td className="border border-black p-2 text-center">
                  <input
                    type="number"
                    name="cat1_d_self"
                    value={scores.cat1_d_self}
                    onChange={handleScoreChange}
                    min="0"
                    max="25"
                    className="w-full text-center border p-1 rounded outline-none focus:ring-1 focus:ring-red-500 font-bold"
                  />
                </td>
                {isAdmin && (
                  <td className="border border-black p-2 text-center bg-gray-50 text-gray-500 font-bold">
                    {data.score?.cat1_d_verified || 0}
                  </td>
                )}
              </tr>
              <tr>
                <td className="border border-black p-2 text-center">e</td>
                <td className="border border-black p-2 font-semibold">Student Feedback</td>
                <td className="border border-black p-2 text-center font-bold">10</td>
                <td className="border border-black p-2 text-center">
                  <input
                    type="number"
                    name="cat1_e_self"
                    value={scores.cat1_e_self}
                    onChange={handleScoreChange}
                    min="0"
                    max="10"
                    className="w-full text-center border p-1 rounded outline-none focus:ring-1 focus:ring-red-500 font-bold"
                  />
                </td>
                {isAdmin && (
                  <td className="border border-black p-2 text-center bg-gray-50 text-gray-500 font-bold">
                    {data.score?.cat1_e_verified || 0}
                  </td>
                )}
              </tr>
              <tr>
                <td className="border border-black p-2 text-center">g</td>
                <td className="border border-black p-2 font-semibold">Co-curricular, extension and field-trip related activities</td>
                <td className="border border-black p-2 text-center font-bold">10</td>
                <td className="border border-black p-2 text-center">
                  <input
                    type="number"
                    name="cat1_g_self"
                    value={scores.cat1_g_self}
                    onChange={handleScoreChange}
                    min="0"
                    max="10"
                    className="w-full text-center border p-1 rounded outline-none focus:ring-1 focus:ring-red-500 font-bold"
                  />
                </td>
                {isAdmin && (
                  <td className="border border-black p-2 text-center bg-gray-50 text-gray-500 font-bold">
                    {data.score?.cat1_g_verified || 0}
                  </td>
                )}
              </tr>
              <tr className="bg-red-50 border-t-2 border-black font-bold text-red-950">
                <td colSpan="2" className="border border-black p-2 text-right">TOTAL CATEGORY I SCORE:</td>
                <td className="border border-black p-2 text-center">155</td>
                <td className="border border-black p-2 text-center text-lg">{totalCat1Self}</td>
                {isAdmin && (
                  <td className="border border-black p-2 text-center text-lg bg-gray-100 text-gray-600">
                    {data.score?.cat1_total_verified || 0}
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
