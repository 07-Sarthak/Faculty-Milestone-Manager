import React, { useState, useEffect, useRef } from 'react';
import { useForm } from '../../context/FormContext';

export default function PartEForm() {
  const { data, saveAppraisalScores, loading } = useForm();
  
  // Check if current user is Admin (HOD / Principal roles mapped to ADMIN in prototype)
  const isAdmin = data.user?.role === 'ADMIN';

  const [scoreForm, setScoreForm] = useState({
    // Verified scores editable by HOD/Admin
    cat1_a_verified: 0,
    cat1_b_verified: 0,
    cat1_c_verified: 0,
    cat1_d_verified: 0,
    cat1_e_verified: 0,
    cat1_g_verified: 0,
    
    cat2_1_verified: 0,
    cat2_2_verified: 0,
    cat2_3_verified: 0,
    cat2_4_verified: 0,

    cat3_a_verified: 0,
    cat3_b_verified: 0,
    cat3_c_verified: 0,
    cat3_d_verified: 0,
    cat3_e_i_verified: 0,
    cat3_e_ii_verified: 0,
    cat3_e_iii_verified: 0,
    cat3_f_verified: 0,

    // Gradings
    gradeTeaching: '',
    gradeExtension: '',
    gradeResearch: '',
    gradeAdministration: '',
    overallGrading: '',
    justification: '',
    hodComments: '',
    hodRemarksSuggestions: '',
    principalRemarks: '',
    hodSigned: false,
    principalSigned: false
  });

  const saveTimeoutRef = useRef(null);

  useEffect(() => {
    if (data && data.score) {
      setScoreForm({
        cat1_a_verified: data.score.cat1_a_verified || 0,
        cat1_b_verified: data.score.cat1_b_verified || 0,
        cat1_c_verified: data.score.cat1_c_verified || 0,
        cat1_d_verified: data.score.cat1_d_verified || 0,
        cat1_e_verified: data.score.cat1_e_verified || 0,
        cat1_g_verified: data.score.cat1_g_verified || 0,

        cat2_1_verified: data.score.cat2_1_verified || 0,
        cat2_2_verified: data.score.cat2_2_verified || 0,
        cat2_3_verified: data.score.cat2_3_verified || 0,
        cat2_4_verified: data.score.cat2_4_verified || 0,

        cat3_a_verified: data.score.cat3_a_verified || 0,
        cat3_b_verified: data.score.cat3_b_verified || 0,
        cat3_c_verified: data.score.cat3_c_verified || 0,
        cat3_d_verified: data.score.cat3_d_verified || 0,
        cat3_e_i_verified: data.score.cat3_e_i_verified || 0,
        cat3_e_ii_verified: data.score.cat3_e_ii_verified || 0,
        cat3_e_iii_verified: data.score.cat3_e_iii_verified || 0,
        cat3_f_verified: data.score.cat3_f_verified || 0,

        gradeTeaching: data.score.gradeTeaching || '',
        gradeExtension: data.score.gradeExtension || '',
        gradeResearch: data.score.gradeResearch || '',
        gradeAdministration: data.score.gradeAdministration || '',
        overallGrading: data.score.overallGrading || '',
        justification: data.score.justification || '',
        hodComments: data.score.hodComments || '',
        hodRemarksSuggestions: data.score.hodRemarksSuggestions || '',
        principalRemarks: data.score.principalRemarks || '',
        hodSigned: data.score.hodSigned || false,
        principalSigned: data.score.principalSigned || false
      });
    }
  }, [data]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    let val = value;
    if (type === 'checkbox') {
      val = checked;
    } else if (name.endsWith('_verified')) {
      val = parseFloat(value) || 0;
    }

    const updatedForm = { ...scoreForm, [name]: val };
    setScoreForm(updatedForm);

    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    saveTimeoutRef.current = setTimeout(() => {
      saveAppraisalScores(updatedForm);
    }, 1000);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <span className="text-gray-500">Loading Summary...</span>
      </div>
    );
  }

  // Calculate totals
  const dbScore = data.score || {};
  const totalCat1Self = (dbScore.cat1_a_self || 0) + (dbScore.cat1_b_self || 0) + (dbScore.cat1_c_self || 0) + (dbScore.cat1_d_self || 0) + (dbScore.cat1_e_self || 0) + (dbScore.cat1_g_self || 0);
  const totalCat1Verified = scoreForm.cat1_a_verified + scoreForm.cat1_b_verified + scoreForm.cat1_c_verified + scoreForm.cat1_d_verified + scoreForm.cat1_e_verified + scoreForm.cat1_g_verified;

  const totalCat2Self = (dbScore.cat2_1_self || 0) + (dbScore.cat2_2_self || 0) + (dbScore.cat2_3_self || 0) + (dbScore.cat2_4_self || 0);
  const totalCat2Verified = scoreForm.cat2_1_verified + scoreForm.cat2_2_verified + scoreForm.cat2_3_verified + scoreForm.cat2_4_verified;

  const totalCat3Self = (dbScore.cat3_a_self || 0) + (dbScore.cat3_b_self || 0) + (dbScore.cat3_c_self || 0) + (dbScore.cat3_d_self || 0) + (dbScore.cat3_e_i_self || 0) + (dbScore.cat3_e_ii_self || 0) + (dbScore.cat3_e_iii_self || 0) + (dbScore.cat3_f_self || 0);
  const totalCat3Verified = scoreForm.cat3_a_verified + scoreForm.cat3_b_verified + scoreForm.cat3_c_verified + scoreForm.cat3_d_verified + scoreForm.cat3_e_i_verified + scoreForm.cat3_e_ii_verified + scoreForm.cat3_e_iii_verified + scoreForm.cat3_f_verified;

  const grandTotalSelf = totalCat1Self + totalCat2Self + totalCat3Self;
  const grandTotalVerified = totalCat1Verified + totalCat2Verified + totalCat3Verified;

  return (
    <div className="max-w-4xl mx-auto space-y-6 mt-6">
      {/* 📋 Form Instructions Banner */}
      <div className="bg-emerald-50 border-l-4 border-emerald-600 p-4 rounded-r-lg shadow-2xs font-sans text-xs text-emerald-900 space-y-1">
        <h4 className="font-bold text-sm text-emerald-950 flex items-center gap-1.5">
          <span>📋 Form Instructions & Guidelines — Summary & Endorsements</span>
          <span className="bg-emerald-200 text-emerald-900 text-[11px] font-bold px-2 py-0.5 rounded-full">
            ✅ Aggregated Self Score: {grandTotalSelf} Points
          </span>
        </h4>
        <p>1. Review your aggregated Self-Appraisal scores across Category I, II, and III below.</p>
        <p>2. Verified scores and official HOD gradings will be processed by committee administrators upon submission.</p>
      </div>

      {/* 1. Grand Summary Table */}
      <div className="bg-white p-8 shadow-sm border border-gray-300 font-serif">
        <div className="text-center space-y-4 mb-6">
          <h3 className="text-lg font-bold text-red-700">Appraisal Summary</h3>
          <p className="text-sm italic text-gray-500">Academic Performance Indicator aggregates across all Category heads</p>
        </div>

        <table className="w-full border-collapse border border-black text-sm text-center">
          <thead>
            <tr className="bg-gray-100 font-bold">
              <th className="border border-black p-3 w-16">Sr.</th>
              <th className="border border-black p-3 text-left">Category Details</th>
              <th className="border border-black p-3 w-36">Total Self-Appraisal Score</th>
              {isAdmin && <th className="border border-black p-3 w-36">Total Verified API Score (Admin)</th>}
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="border border-black p-3">I</td>
              <td className="border border-black p-3 text-left font-semibold">Teaching, Learning and Evaluation Related Activities</td>
              <td className="border border-black p-3 text-lg font-bold">{totalCat1Self}</td>
              {isAdmin && <td className="border border-black p-3 text-lg font-bold text-emerald-700 bg-gray-50">{totalCat1Verified}</td>}
            </tr>
            <tr>
              <td className="border border-black p-3">II</td>
              <td className="border border-black p-3 text-left font-semibold">Co-curricular, Extension & Professional Development Activities</td>
              <td className="border border-black p-3 text-lg font-bold">{totalCat2Self}</td>
              {isAdmin && <td className="border border-black p-3 text-lg font-bold text-emerald-700 bg-gray-50">{totalCat2Verified}</td>}
            </tr>
            <tr>
              <td className="border border-black p-3">III</td>
              <td className="border border-black p-3 text-left font-semibold">Research and Academic Contributions</td>
              <td className="border border-black p-3 text-lg font-bold">{totalCat3Self}</td>
              {isAdmin && <td className="border border-black p-3 text-lg font-bold text-emerald-700 bg-gray-50">{totalCat3Verified}</td>}
            </tr>
            <tr className="bg-red-50 border-t-4 border-black font-extrabold text-red-950">
              <td colSpan="2" className="border border-black p-4 text-right text-md">GRAND TOTAL SCORE:</td>
              <td className="border border-black p-4 text-2xl">{grandTotalSelf}</td>
              {isAdmin && <td className="border border-black p-4 text-2xl text-emerald-800 bg-red-100">{grandTotalVerified}</td>}
            </tr>
          </tbody>
        </table>
      </div>

      {/* 2. Admin Verification Mode Scores Form (Only visible to Admin) */}
      {isAdmin && (
        <div className="bg-white p-6 shadow-sm border border-amber-300 font-sans rounded-lg bg-amber-50/20">
          <h4 className="text-md font-bold text-amber-800 border-b pb-2 mb-4">
            HOD / Reviewer Score Verification Board
          </h4>
          <p className="text-xs text-amber-700 mb-4">You are logged in as administrator. Editing verified scores below will update the database instantly.</p>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Cat I (a) Verified</label>
              <input type="number" name="cat1_a_verified" value={scoreForm.cat1_a_verified} onChange={handleChange} className="w-full border p-2 text-sm rounded bg-white" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Cat I (b) Verified</label>
              <input type="number" name="cat1_b_verified" value={scoreForm.cat1_b_verified} onChange={handleChange} className="w-full border p-2 text-sm rounded bg-white" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Cat I (c) Verified</label>
              <input type="number" name="cat1_c_verified" value={scoreForm.cat1_c_verified} onChange={handleChange} className="w-full border p-2 text-sm rounded bg-white" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Cat I (d) Verified</label>
              <input type="number" name="cat1_d_verified" value={scoreForm.cat1_d_verified} onChange={handleChange} className="w-full border p-2 text-sm rounded bg-white" />
            </div>
            
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Cat II (1) Verified</label>
              <input type="number" name="cat2_1_verified" value={scoreForm.cat2_1_verified} onChange={handleChange} className="w-full border p-2 text-sm rounded bg-white" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Cat II (2) Verified</label>
              <input type="number" name="cat2_2_verified" value={scoreForm.cat2_2_verified} onChange={handleChange} className="w-full border p-2 text-sm rounded bg-white" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Cat II (3) Verified</label>
              <input type="number" name="cat2_3_verified" value={scoreForm.cat2_3_verified} onChange={handleChange} className="w-full border p-2 text-sm rounded bg-white" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Cat II (4) Verified</label>
              <input type="number" name="cat2_4_verified" value={scoreForm.cat2_4_verified} onChange={handleChange} className="w-full border p-2 text-sm rounded bg-white" />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Cat III (A) Verified</label>
              <input type="number" name="cat3_a_verified" value={scoreForm.cat3_a_verified} onChange={handleChange} className="w-full border p-2 text-sm rounded bg-white" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Cat III (B) Verified</label>
              <input type="number" name="cat3_b_verified" value={scoreForm.cat3_b_verified} onChange={handleChange} className="w-full border p-2 text-sm rounded bg-white" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Cat III (C) Verified</label>
              <input type="number" name="cat3_c_verified" value={scoreForm.cat3_c_verified} onChange={handleChange} className="w-full border p-2 text-sm rounded bg-white" />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 mb-1">Cat III (D) Verified</label>
              <input type="number" name="cat3_d_verified" value={scoreForm.cat3_d_verified} onChange={handleChange} className="w-full border p-2 text-sm rounded bg-white" />
            </div>
          </div>
        </div>
      )}

      {/* 3. Grading & Signatures Layout Box */}
      <div className="bg-white p-8 shadow-sm border border-gray-300 font-serif space-y-6">
        <h4 className="text-md font-bold uppercase underline text-center">PART C : HOD & PRINCIPAL APPRAISAL</h4>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
          {/* HOD Gradings */}
          <div className="space-y-4">
            <h5 className="font-bold border-b pb-1">HOD Performance Grading</h5>
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Teaching & Evaluation Grading</label>
              {isAdmin ? (
                <select name="gradeTeaching" value={scoreForm.gradeTeaching} onChange={handleChange} className="border p-2 w-full rounded bg-white text-xs">
                  <option value="">Select Grade</option>
                  <option value="Outstanding">Outstanding</option>
                  <option value="Very Good">Very Good</option>
                  <option value="Good">Good</option>
                  <option value="Satisfactory">Satisfactory</option>
                  <option value="Unsatisfactory">Unsatisfactory</option>
                </select>
              ) : (
                <p className="font-bold text-gray-600 border-b pb-1">{scoreForm.gradeTeaching || 'Pending Evaluation'}</p>
              )}
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Extension / Co-curricular Activities</label>
              {isAdmin ? (
                <select name="gradeExtension" value={scoreForm.gradeExtension} onChange={handleChange} className="border p-2 w-full rounded bg-white text-xs">
                  <option value="">Select Grade</option>
                  <option value="Outstanding">Outstanding</option>
                  <option value="Very Good">Very Good</option>
                  <option value="Good">Good</option>
                  <option value="Satisfactory">Satisfactory</option>
                  <option value="Unsatisfactory">Unsatisfactory</option>
                </select>
              ) : (
                <p className="font-bold text-gray-600 border-b pb-1">{scoreForm.gradeExtension || 'Pending Evaluation'}</p>
              )}
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Research & Academic Activities</label>
              {isAdmin ? (
                <select name="gradeResearch" value={scoreForm.gradeResearch} onChange={handleChange} className="border p-2 w-full rounded bg-white text-xs">
                  <option value="">Select Grade</option>
                  <option value="Outstanding">Outstanding</option>
                  <option value="Very Good">Very Good</option>
                  <option value="Good">Good</option>
                  <option value="Satisfactory">Satisfactory</option>
                  <option value="Unsatisfactory">Unsatisfactory</option>
                </select>
              ) : (
                <p className="font-bold text-gray-600 border-b pb-1">{scoreForm.gradeResearch || 'Pending Evaluation'}</p>
              )}
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Overall Grading</label>
              {isAdmin ? (
                <select name="overallGrading" value={scoreForm.overallGrading} onChange={handleChange} className="border p-2 w-full rounded bg-red-50 text-xs font-bold">
                  <option value="">Select Grade</option>
                  <option value="Outstanding">Outstanding</option>
                  <option value="Very Good">Very Good</option>
                  <option value="Good">Good</option>
                  <option value="Satisfactory">Satisfactory</option>
                  <option value="Unsatisfactory">Unsatisfactory</option>
                </select>
              ) : (
                <p className="font-extrabold text-red-800 border-b pb-1 text-md">{scoreForm.overallGrading || 'Pending Evaluation'}</p>
              )}
            </div>
          </div>

          {/* Verification Remarks */}
          <div className="space-y-4">
            <h5 className="font-bold border-b pb-1">HOD Remarks & Justification</h5>
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Evaluation Justification</label>
              {isAdmin ? (
                <textarea name="justification" value={scoreForm.justification} onChange={handleChange} rows="3" className="border p-2 w-full rounded text-xs" placeholder="Explain the reasons for overall grading..." />
              ) : (
                <p className="italic text-gray-600 bg-gray-50 p-2 rounded text-xs min-h-[60px] border">{scoreForm.justification || 'No comments logged.'}</p>
              )}
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Suggestions / Improvements</label>
              {isAdmin ? (
                <textarea name="hodRemarksSuggestions" value={scoreForm.hodRemarksSuggestions} onChange={handleChange} rows="2" className="border p-2 w-full rounded text-xs" placeholder="Identify areas of improvement..." />
              ) : (
                <p className="italic text-gray-600 bg-gray-50 p-2 rounded text-xs min-h-[40px] border">{scoreForm.hodRemarksSuggestions || 'No suggestions logged.'}</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
