import React, { useState, useEffect, useRef } from 'react';
import { useForm } from '../../context/FormContext';
import { Plus, Trash2, Edit3, Sparkles, CheckCircle2 } from 'lucide-react';
import { useToast } from '../../context/ToastContext';
import MarkingCriteriaBadge from '../../components/MarkingCriteriaBadge';
import AICertificateExtractor from '../../components/AICertificateExtractor';
import ConferenceSuggestions from '../../components/ConferenceSuggestions';
import { API_BASE } from '../../api/config';

export default function PartDForm() {
  const { data, saveCategoryIIIItem, deleteCategoryIIIItem, saveAppraisalScores, loading } = useForm();
  const toast = useToast();
  const [activeTab, setActiveTab] = useState('journals');

  const isAdmin = data.user?.role === 'ADMIN';

  // Form states for each table
  const [journalForm, setJournalForm] = useState({ id: '', title: '', journalName: '', volumeNo: '', pageNo: '', issnIsbnNo: '', indexing: '', guideMentor: 'No', selfScore: '' });
  const [bookForm, setBookForm] = useState({ id: '', title: '', bookTitle: '', editorPublisher: '', issnIsbnNo: '', peerReviewed: 'No', noOfCoauthors: 0, isMainAuthor: 'Yes', selfScore: '' });
  const [projectForm, setProjectForm] = useState({ id: '', title: '', agency: '', period: '', grantAmount: '', projectType: 'ONGOING', outcome: '', selfScore: '' });
  const [guidanceForm, setGuidanceForm] = useState({ id: '', degreeType: 'PHD', noEnrolled: 0, thesisSubmitted: 0, degreeAwarded: 0, selfScore: '' });
  const [fdpForm, setFdpForm] = useState({ id: '', programme: '', duration: '', organizedBy: '', selfScore: '', filepath: '', filename: '' });

  const [paperForm, setPaperForm] = useState({ id: '', titleOfPaper: '', titleOfConference: '', organizedBy: '', level: 'I', selfScore: '', filepath: '', filename: '' });
  const [lectureForm, setLectureForm] = useState({ id: '', titleOfLecture: '', titleOfConference: '', organizedBy: '', level: 'I', selfScore: '' });
  const [awardForm, setAwardForm] = useState({ id: '', awardName: '', fellowshipPostDoc: '', agency: '', level: 'I', disciplineSpecific: 'No', degreeWon: '', selfScore: '' });

  // Self-Appraisal Category III scores
  const [scores, setScores] = useState({
    cat3_a_self: 0,
    cat3_b_self: 0,
    cat3_c_self: 0,
    cat3_d_self: 0,
    cat3_e_i_self: 0,
    cat3_e_ii_self: 0,
    cat3_e_iii_self: 0,
    cat3_f_self: 0
  });

  const scoreTimeoutRef = useRef(null);

  useEffect(() => {
    if (data && data.score) {
      setScores({
        cat3_a_self: data.score.cat3_a_self || 0,
        cat3_b_self: data.score.cat3_b_self || 0,
        cat3_c_self: data.score.cat3_c_self || 0,
        cat3_d_self: data.score.cat3_d_self || 0,
        cat3_e_i_self: data.score.cat3_e_i_self || 0,
        cat3_e_ii_self: data.score.cat3_e_ii_self || 0,
        cat3_e_iii_self: data.score.cat3_e_iii_self || 0,
        cat3_f_self: data.score.cat3_f_self || 0
      });
    }
  }, [data]);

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

  // Auto Self-Evaluation for Category III
  const autoSelfEvaluateScore = () => {
    const sumSelf = (arr) => (arr || []).reduce((acc, item) => acc + (item.selfScore || 0), 0);

    const newScores = {
      cat3_a_self: sumSelf(data.publications),
      cat3_b_self: sumSelf(data.bookChapters),
      cat3_c_self: sumSelf(data.researchProjects),
      cat3_d_self: sumSelf(data.researchGuidance),
      cat3_e_i_self: sumSelf(data.fdpRecords),
      cat3_e_ii_self: sumSelf(data.papersPresented),
      cat3_e_iii_self: sumSelf(data.invitedLectures),
      cat3_f_self: sumSelf(data.awardRecords)
    };

    setScores(newScores);
    saveAppraisalScores(newScores);
  };

  const handleItemSubmit = async (e, type, formState, setFormState) => {
    e.preventDefault();
    const payload = { ...formState };
    if (payload.id) payload.id = parseInt(payload.id);
    if (payload.selfScore) payload.selfScore = parseFloat(payload.selfScore);
    if (payload.grantAmount) payload.grantAmount = parseFloat(payload.grantAmount);
    if (payload.noOfCoauthors) payload.noOfCoauthors = parseInt(payload.noOfCoauthors);
    if (payload.noEnrolled) payload.noEnrolled = parseInt(payload.noEnrolled);
    if (payload.thesisSubmitted) payload.thesisSubmitted = parseInt(payload.thesisSubmitted);
    if (payload.degreeAwarded) payload.degreeAwarded = parseInt(payload.degreeAwarded);

    await saveCategoryIIIItem(type, payload);
    const emptyForm = Object.keys(formState).reduce((acc, key) => {
      acc[key] = key === 'peerReviewed' || key === 'isMainAuthor' || key === 'disciplineSpecific' ? 'No' : key === 'guideMentor' ? 'No' : key === 'degreeType' ? 'PHD' : key === 'projectType' ? 'ONGOING' : key === 'level' ? 'I' : key === 'noOfCoauthors' || key === 'noEnrolled' || key === 'thesisSubmitted' || key === 'degreeAwarded' ? 0 : '';
      return acc;
    }, {});
    setFormState(emptyForm);
  };

  // AI extracted data handler for FDP
  const handleFdpExtractedData = (extracted) => {
    setFdpForm(prev => ({
      ...prev,
      programme: extracted.title || '',
      organizedBy: extracted.organizedBy || '',
      duration: extracted.duration || '',
      selfScore: extracted.suggestedScore || '',
      filepath: extracted.filepath || '',
      filename: extracted.filename || ''
    }));
    setActiveTab('fdp');
    toast.success('FDP form pre-filled with AI extracted data & certificate attached!');
  };

  // AI extracted data handler for Paper
  const handlePaperExtractedData = (extracted) => {
    setPaperForm(prev => ({
      ...prev,
      titleOfPaper: extracted.title || '',
      titleOfConference: extracted.title || '',
      organizedBy: extracted.organizedBy || '',
      level: extracted.level === 'International' ? 'I' : 'N',
      selfScore: extracted.suggestedScore || '',
      filepath: extracted.filepath || '',
      filename: extracted.filename || ''
    }));
    setActiveTab('conferences');
    toast.success('Conference paper form pre-filled with AI extracted data & certificate attached!');
  };

  // Conference suggestions → pre-fill paper form handler
  const handleConferenceSuggestionApply = (conf) => {
    setPaperForm(prev => ({
      ...prev,
      titleOfPaper: '',
      titleOfConference: conf.name + ' — ' + conf.fullName,
      organizedBy: conf.organizer,
      level: conf.level === 'International' ? 'I' : conf.level === 'National' ? 'N' : 'S',
      selfScore: conf.apiScore
    }));
    toast.success(`Form pre-filled with ${conf.name}. Add your paper title and submit!`);
    // Scroll to form
    setTimeout(() => {
      document.getElementById('conference-paper-form')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 200);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <span className="text-gray-500">Loading Category III records...</span>
      </div>
    );
  }

  const totalCat3Self = Object.values(scores).reduce((sum, v) => sum + v, 0);

  const tabs = [
    { id: 'journals', label: 'III (A) Journals', count: (data.publications || []).length },
    { id: 'books', label: 'III (B) Books', count: (data.bookChapters || []).length },
    { id: 'projects', label: 'III (C) Projects', count: (data.researchProjects || []).length },
    { id: 'guidance', label: 'III (D) Guidance', count: (data.researchGuidance || []).length },
    { id: 'fdp', label: 'III (E)(i) FDP/Training', count: (data.fdpRecords || []).length },
    { id: 'conferences', label: 'III (E)(ii) Conferences', count: (data.papersPresented || []).length },
    { id: 'lectures', label: 'III (E)(iii) Lectures', count: (data.invitedLectures || []).length },
    { id: 'awards', label: 'III (F) Awards/Patents', count: (data.awardRecords || []).length }
  ];

  const totalResearchCount = tabs.reduce((acc, t) => acc + (t.count || 0), 0);

  return (
    <div className="max-w-4xl mx-auto space-y-6 mt-6">
      {/* 📋 Form Instructions Banner */}
      <div className="bg-purple-50 border-l-4 border-purple-600 p-4 rounded-r-lg shadow-2xs font-sans text-xs text-purple-900 space-y-1">
        <h4 className="font-bold text-sm text-purple-950 flex items-center gap-1.5">
          <span>📋 Form Instructions & Guidelines — Part B Category III</span>
          {totalResearchCount > 0 && (
            <span className="bg-emerald-100 text-emerald-800 text-[11px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
              ✅ {totalResearchCount} Research Records Logged
            </span>
          )}
        </h4>
        <p>1. Select the relevant tab below to add Journals, Books, Projects, Guidance, FDPs, Conferences, Lectures, or Awards.</p>
        <p>2. Use the <strong>"AI Certificate Data Extractor"</strong> to upload certificate PDFs/Images to auto-extract details.</p>
        <p>3. Explore the <strong>"Upcoming Conference & FDP Opportunities"</strong> panel to discover active conferences to apply for.</p>
      </div>

      {/* Visual Header */}
      <div className="bg-white p-6 shadow-sm border border-gray-300 font-serif text-center">
        <h3 className="text-lg font-bold text-red-700">Part B Category III</h3>
        <h4 className="text-md font-bold uppercase underline text-gray-800">Research and Academic Contributions</h4>
      </div>

      {/* Tabs list with completion tick marks */}
      <div className="flex flex-wrap border-b border-gray-200 bg-white p-2 rounded-t-lg shadow-sm">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id)}
            className={`px-3 py-2 text-xs font-semibold rounded mr-1 mb-1 transition-all flex items-center space-x-1.5 ${
              activeTab === t.id
                ? 'bg-red-600 text-white'
                : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            <span>{t.label}</span>
            {t.count > 0 ? (
              <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-bold ${activeTab === t.id ? 'bg-white text-red-700' : 'bg-emerald-100 text-emerald-800'}`}>
                ✅ {t.count}
              </span>
            ) : null}
          </button>
        ))}
      </div>

      {/* Tab Panels */}
      <div className="bg-white p-6 shadow-sm border border-gray-300 rounded-b-lg">
        {activeTab === 'journals' && (
          <div className="space-y-6">
            <h5 className="font-bold border-b pb-2 text-md">III (A): Research Papers in Peer Reviewed/Refereed Journals</h5>
            <MarkingCriteriaBadge
              title="III (A) Research Papers Criteria"
              criteriaList={[
                { level: 'SCI / Scopus / Web of Science Indexed', marks: '25 Marks / paper' },
                { level: 'UGC CARE Listed / Peer Reviewed Journal', marks: '15 Marks / paper' },
                { level: 'Non-Refereed / Other Standard Journal', marks: '10 Marks / paper' }
              ]}
            />
            <form onSubmit={(e) => handleItemSubmit(e, 'publication', journalForm, setJournalForm)} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input type="text" placeholder="Paper Title *" value={journalForm.title} onChange={e=>setJournalForm({...journalForm, title: e.target.value})} required className="border p-2 text-sm rounded" />
              <input type="text" placeholder="Journal Name *" value={journalForm.journalName} onChange={e=>setJournalForm({...journalForm, journalName: e.target.value})} required className="border p-2 text-sm rounded" />
              <input type="text" placeholder="Vol No, Page No" value={journalForm.volumeNo} onChange={e=>setJournalForm({...journalForm, volumeNo: e.target.value})} className="border p-2 text-sm rounded" />
              <input type="text" placeholder="ISSN / ISBN No" value={journalForm.issnIsbnNo} onChange={e=>setJournalForm({...journalForm, issnIsbnNo: e.target.value})} className="border p-2 text-sm rounded" />
              <input type="text" placeholder="Indexing (SCI, Scopus, etc.)" value={journalForm.indexing} onChange={e=>setJournalForm({...journalForm, indexing: e.target.value})} className="border p-2 text-sm rounded" />
              <select value={journalForm.guideMentor} onChange={e=>setJournalForm({...journalForm, guideMentor: e.target.value})} className="border p-2 text-sm rounded bg-white">
                <option value="No">Are you Guide/Mentor? No</option>
                <option value="Yes">Are you Guide/Mentor? Yes</option>
              </select>
              <input type="number" placeholder="Self API Score Claimed *" value={journalForm.selfScore} onChange={e=>setJournalForm({...journalForm, selfScore: e.target.value})} required className="border p-2 text-sm rounded" />
              <button type="submit" className="bg-red-600 text-white text-sm font-semibold rounded p-2 hover:bg-red-700">Add Journal</button>
            </form>
            <table className="w-full border-collapse border border-black text-xs text-center mt-4">
              <thead>
                <tr className="bg-gray-50">
                  <th className="border border-black p-2">Title</th>
                  <th className="border border-black p-2">Journal</th>
                  <th className="border border-black p-2">ISSN/ISBN</th>
                  <th className="border border-black p-2">Indexing</th>
                  <th className="border border-black p-2">Score</th>
                  <th className="border border-black p-2">Actions</th>
                </tr>
              </thead>
              <tbody>
                {(!data.publications || data.publications.length === 0) ? (
                  <tr><td colSpan="6" className="border border-black p-3 text-gray-400 italic">No publications logged.</td></tr>
                ) : (
                  data.publications.map(p => (
                    <tr key={p.id}>
                      <td className="border border-black p-2 text-left">{p.title}</td>
                      <td className="border border-black p-2">{p.journalName}</td>
                      <td className="border border-black p-2">{p.issnIsbnNo || '-'}</td>
                      <td className="border border-black p-2">{p.indexing || '-'}</td>
                      <td className="border border-black p-2 font-bold">{p.selfScore}</td>
                      <td className="border border-black p-1">
                        <button onClick={() => deleteCategoryIIIItem('publication', p.id)} className="text-red-600 hover:underline">Delete</button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'books' && (
          <div className="space-y-6">
            <h5 className="font-bold border-b pb-2 text-md">III (B): Book Chapters / Published Books</h5>
            <MarkingCriteriaBadge
              title="III (B) Published Books Criteria"
              criteriaList={[
                { level: 'International Publisher Book', marks: '50 Marks / book' },
                { level: 'National Publisher Book', marks: '25 Marks / book' },
                { level: 'Chapter in International Book', marks: '10 Marks / chapter' }
              ]}
            />
            <form onSubmit={(e) => handleItemSubmit(e, 'book', bookForm, setBookForm)} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input type="text" placeholder="Book Title *" value={bookForm.bookTitle} onChange={e=>setBookForm({...bookForm, bookTitle: e.target.value})} required className="border p-2 text-sm rounded" />
              <input type="text" placeholder="Chapter Title (if applicable)" value={bookForm.title} onChange={e=>setBookForm({...bookForm, title: e.target.value})} className="border p-2 text-sm rounded" />
              <input type="text" placeholder="Publisher / Editor *" value={bookForm.editorPublisher} onChange={e=>setBookForm({...bookForm, editorPublisher: e.target.value})} required className="border p-2 text-sm rounded" />
              <input type="text" placeholder="ISSN / ISBN No" value={bookForm.issnIsbnNo} onChange={e=>setBookForm({...bookForm, issnIsbnNo: e.target.value})} className="border p-2 text-sm rounded" />
              <select value={bookForm.peerReviewed} onChange={e=>setBookForm({...bookForm, peerReviewed: e.target.value})} className="border p-2 text-sm rounded bg-white">
                <option value="No">Peer Reviewed? No</option>
                <option value="Yes">Peer Reviewed? Yes</option>
              </select>
              <input type="number" placeholder="No. of Co-authors" value={bookForm.noOfCoauthors} onChange={e=>setBookForm({...bookForm, noOfCoauthors: e.target.value})} className="border p-2 text-sm rounded" />
              <input type="number" placeholder="Self API Score *" value={bookForm.selfScore} onChange={e=>setBookForm({...bookForm, selfScore: e.target.value})} required className="border p-2 text-sm rounded" />
              <button type="submit" className="bg-red-600 text-white text-sm font-semibold rounded p-2 hover:bg-red-700">Add Book Chapter</button>
            </form>
            <table className="w-full border-collapse border border-black text-xs text-center mt-4">
              <thead>
                <tr className="bg-gray-50">
                  <th className="border border-black p-2">Book Title</th>
                  <th className="border border-black p-2">Publisher</th>
                  <th className="border border-black p-2">ISSN/ISBN</th>
                  <th className="border border-black p-2">Score</th>
                  <th className="border border-black p-2">Actions</th>
                </tr>
              </thead>
              <tbody>
                {(!data.bookChapters || data.bookChapters.length === 0) ? (
                  <tr><td colSpan="5" className="border border-black p-3 text-gray-400 italic">No book entries logged.</td></tr>
                ) : (
                  (data.bookChapters || []).map(b => (
                    <tr key={b.id}>
                      <td className="border border-black p-2 text-left"><strong>{b.bookTitle}</strong> {b.title ? `(${b.title})` : ''}</td>
                      <td className="border border-black p-2">{b.editorPublisher}</td>
                      <td className="border border-black p-2">{b.issnIsbnNo || '-'}</td>
                      <td className="border border-black p-2 font-bold">{b.selfScore}</td>
                      <td className="border border-black p-1">
                        <button onClick={() => deleteCategoryIIIItem('book', b.id)} className="text-red-600 hover:underline">Delete</button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'projects' && (
          <div className="space-y-6">
            <h5 className="font-bold border-b pb-2 text-md">III (C): Sponsored Research Projects</h5>
            <MarkingCriteriaBadge
              title="III (C) Research Projects Criteria"
              criteriaList={[
                { level: 'Major Project (> Rs. 10 Lakhs)', marks: '20 Marks / project' },
                { level: 'Minor Project (< Rs. 10 Lakhs)', marks: '10 Marks / project' }
              ]}
            />
            <form onSubmit={(e) => handleItemSubmit(e, 'project', projectForm, setProjectForm)} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input type="text" placeholder="Project Title *" value={projectForm.title} onChange={e=>setProjectForm({...projectForm, title: e.target.value})} required className="border p-2 text-sm rounded" />
              <input type="text" placeholder="Funding Agency *" value={projectForm.agency} onChange={e=>setProjectForm({...projectForm, agency: e.target.value})} required className="border p-2 text-sm rounded" />
              <input type="text" placeholder="Period / Duration" value={projectForm.period} onChange={e=>setProjectForm({...projectForm, period: e.target.value})} className="border p-2 text-sm rounded" />
              <input type="number" step="0.01" placeholder="Grant Amount (in Lakhs) *" value={projectForm.grantAmount} onChange={e=>setProjectForm({...projectForm, grantAmount: e.target.value})} required className="border p-2 text-sm rounded" />
              <select value={projectForm.projectType} onChange={e=>setProjectForm({...projectForm, projectType: e.target.value})} className="border p-2 text-sm rounded bg-white">
                <option value="ONGOING">ONGOING Project</option>
                <option value="COMPLETED">COMPLETED Project</option>
                <option value="NEED_BASED">Institutional NEED-BASED Project</option>
              </select>
              <input type="text" placeholder="Outcome (Patents/Products etc.)" value={projectForm.outcome} onChange={e=>setProjectForm({...projectForm, outcome: e.target.value})} className="border p-2 text-sm rounded" />
              <input type="number" placeholder="Self API Score *" value={projectForm.selfScore} onChange={e=>setProjectForm({...projectForm, selfScore: e.target.value})} required className="border p-2 text-sm rounded" />
              <button type="submit" className="bg-red-600 text-white text-sm font-semibold rounded p-2 hover:bg-red-700">Add Project</button>
            </form>
            <table className="w-full border-collapse border border-black text-xs text-center mt-4">
              <thead>
                <tr className="bg-gray-50">
                  <th className="border border-black p-2">Project Title</th>
                  <th className="border border-black p-2">Agency</th>
                  <th className="border border-black p-2">Amount (Lakhs)</th>
                  <th className="border border-black p-2">Type</th>
                  <th className="border border-black p-2">Score</th>
                  <th className="border border-black p-2">Actions</th>
                </tr>
              </thead>
              <tbody>
                {(!data.researchProjects || data.researchProjects.length === 0) ? (
                  <tr><td colSpan="6" className="border border-black p-3 text-gray-400 italic">No project entries logged.</td></tr>
                ) : (
                  (data.researchProjects || []).map(p => (
                    <tr key={p.id}>
                      <td className="border border-black p-2 text-left">{p.title}</td>
                      <td className="border border-black p-2">{p.agency}</td>
                      <td className="border border-black p-2">{p.grantAmount} L</td>
                      <td className="border border-black p-2 font-bold">{p.projectType}</td>
                      <td className="border border-black p-2 font-bold">{p.selfScore}</td>
                      <td className="border border-black p-1">
                        <button onClick={() => deleteCategoryIIIItem('project', p.id)} className="text-red-600 hover:underline">Delete</button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'guidance' && (
          <div className="space-y-6">
            <h5 className="font-bold border-b pb-2 text-md">III (D): Research Guidance</h5>
            <MarkingCriteriaBadge
              title="III (D) Guidance Criteria"
              criteriaList={[
                { level: 'Ph.D. Degree Awarded', marks: '10 Marks / candidate' },
                { level: 'Ph.D. Thesis Submitted', marks: '7 Marks / candidate' },
                { level: 'M.E. / M.Tech Degree Awarded', marks: '3 Marks / candidate' }
              ]}
            />
            <form onSubmit={(e) => handleItemSubmit(e, 'guidance', guidanceForm, setGuidanceForm)} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <select value={guidanceForm.degreeType} onChange={e=>setGuidanceForm({...guidanceForm, degreeType: e.target.value})} className="border p-2 text-sm rounded bg-white">
                <option value="PHD">Ph.D. Guidance</option>
                <option value="MPHIL_ME">M.Phil / M.E. Guidance</option>
              </select>
              <input type="number" placeholder="No. Enrolled *" value={guidanceForm.noEnrolled} onChange={e=>setGuidanceForm({...guidanceForm, noEnrolled: e.target.value})} required className="border p-2 text-sm rounded" />
              <input type="number" placeholder="Thesis Submitted" value={guidanceForm.thesisSubmitted} onChange={e=>setGuidanceForm({...guidanceForm, thesisSubmitted: e.target.value})} className="border p-2 text-sm rounded" />
              <input type="number" placeholder="Degrees Awarded" value={guidanceForm.degreeAwarded} onChange={e=>setGuidanceForm({...guidanceForm, degreeAwarded: e.target.value})} className="border p-2 text-sm rounded" />
              <input type="number" placeholder="Self API Score *" value={guidanceForm.selfScore} onChange={e=>setGuidanceForm({...guidanceForm, selfScore: e.target.value})} required className="border p-2 text-sm rounded" />
              <button type="submit" className="bg-red-600 text-white text-sm font-semibold rounded p-2 hover:bg-red-700">Add Guidance Record</button>
            </form>
            <table className="w-full border-collapse border border-black text-xs text-center mt-4">
              <thead>
                <tr className="bg-gray-50">
                  <th className="border border-black p-2">Degree Type</th>
                  <th className="border border-black p-2">Enrolled</th>
                  <th className="border border-black p-2">Submitted</th>
                  <th className="border border-black p-2">Awarded</th>
                  <th className="border border-black p-2">Score</th>
                  <th className="border border-black p-2">Actions</th>
                </tr>
              </thead>
              <tbody>
                {(!data.researchGuidance || data.researchGuidance.length === 0) ? (
                  <tr><td colSpan="6" className="border border-black p-3 text-gray-400 italic">No guidance logged.</td></tr>
                ) : (
                  (data.researchGuidance || []).map(g => (
                    <tr key={g.id}>
                      <td className="border border-black p-2 font-bold">{g.degreeType}</td>
                      <td className="border border-black p-2">{g.noEnrolled}</td>
                      <td className="border border-black p-2">{g.thesisSubmitted}</td>
                      <td className="border border-black p-2">{g.degreeAwarded}</td>
                      <td className="border border-black p-2 font-bold">{g.selfScore}</td>
                      <td className="border border-black p-1">
                        <button onClick={() => deleteCategoryIIIItem('guidance', g.id)} className="text-red-600 hover:underline">Delete</button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'fdp' && (
          <div className="space-y-6">
            <h5 className="font-bold border-b pb-2 text-md">III (E)(i): Training Courses, Teaching-Learning-Evaluation Technology, FDPs</h5>
            <MarkingCriteriaBadge
              title="III (E)(i) FDP & Refresher Courses Criteria"
              criteriaList={[
                { level: '2 Weeks / 10+ Days Duration FDP', marks: '20 Marks / course' },
                { level: '1 Week / 5-9 Days Duration FDP', marks: '10 Marks / course' }
              ]}
            />
            {/* AI Certificate Extractor Widget */}
            <AICertificateExtractor onExtractedData={handleFdpExtractedData} />

            <form onSubmit={(e) => handleItemSubmit(e, 'fdp', fdpForm, setFdpForm)} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input type="text" placeholder="Programme / Course Title *" value={fdpForm.programme} onChange={e=>setFdpForm({...fdpForm, programme: e.target.value})} required className="border p-2 text-sm rounded md:col-span-2" />
              <input type="text" placeholder="Duration (e.g. 1 Week / 2 Weeks) *" value={fdpForm.duration} onChange={e=>setFdpForm({...fdpForm, duration: e.target.value})} required className="border p-2 text-sm rounded" />
              <input type="text" placeholder="Organized By *" value={fdpForm.organizedBy} onChange={e=>setFdpForm({...fdpForm, organizedBy: e.target.value})} required className="border p-2 text-sm rounded" />
              <input type="number" placeholder="Self API Score *" value={fdpForm.selfScore} onChange={e=>setFdpForm({...fdpForm, selfScore: e.target.value})} required className="border p-2 text-sm rounded" />
              <button type="submit" className="bg-red-600 text-white text-sm font-semibold rounded p-2 hover:bg-red-700">Add Course/FDP</button>
            </form>
            <table className="w-full border-collapse border border-black text-xs text-center mt-4">
              <thead>
                <tr className="bg-gray-50">
                  <th className="border border-black p-2">Programme Title</th>
                  <th className="border border-black p-2">Duration</th>
                  <th className="border border-black p-2">Organized By</th>
                  <th className="border border-black p-2">Score</th>
                  <th className="border border-black p-2">Actions</th>
                </tr>
              </thead>
              <tbody>
                {(!data.fdpRecords || data.fdpRecords.length === 0) ? (
                  <tr><td colSpan="5" className="border border-black p-3 text-gray-400 italic">No courses logged.</td></tr>
                ) : (
                  (data.fdpRecords || []).map(f => (
                    <tr key={f.id}>
                      <td className="border border-black p-2 text-left">
                        <div className="font-semibold">{f.programme}</div>
                        {f.filepath && (
                          <a 
                            href={`${API_BASE}${f.filepath}`} 
                            target="_blank" 
                            rel="noreferrer"
                            className="text-xs text-red-600 hover:underline inline-flex items-center mt-1 font-bold font-sans"
                          >
                            <span className="mr-1">📄</span> View Certificate ({f.filename})
                          </a>
                        )}
                      </td>
                      <td className="border border-black p-2">{f.duration}</td>
                      <td className="border border-black p-2">{f.organizedBy}</td>
                      <td className="border border-black p-2 font-bold">{f.selfScore}</td>
                      <td className="border border-black p-1">
                        <button onClick={() => deleteCategoryIIIItem('fdp', f.id)} className="text-red-600 hover:underline">Delete</button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'conferences' && (
          <div className="space-y-6">
            <h5 className="font-bold border-b pb-2 text-md">III (E)(ii): Papers Presented in Conferences, Seminars, Workshops</h5>
            <MarkingCriteriaBadge
              title="III (E)(ii) Conference Papers Criteria"
              criteriaList={[
                { level: 'International Conference', marks: '15 Marks / paper' },
                { level: 'National Level Conference', marks: '10 Marks / paper' },
                { level: 'State / University Level', marks: '5 Marks / paper' },
                { level: 'Regional Level', marks: '3 Marks / paper' },
                { level: 'College Level Seminar', marks: '2 Marks / paper' }
              ]}
            />

            {/* 🎓 Conference Suggestions Panel */}
            <ConferenceSuggestions
              compact={false}
              onApplyClick={handleConferenceSuggestionApply}
            />

            {/* AI Certificate Extractor Widget */}
            <AICertificateExtractor onExtractedData={handlePaperExtractedData} />

            <form id="conference-paper-form" onSubmit={(e) => handleItemSubmit(e, 'paper', paperForm, setPaperForm)} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input type="text" placeholder="Paper Title *" value={paperForm.titleOfPaper} onChange={e=>setPaperForm({...paperForm, titleOfPaper: e.target.value})} required className="border p-2 text-sm rounded" />
              <input type="text" placeholder="Conference Name *" value={paperForm.titleOfConference} onChange={e=>setPaperForm({...paperForm, titleOfConference: e.target.value})} required className="border p-2 text-sm rounded" />
              <input type="text" placeholder="Organized By *" value={paperForm.organizedBy} onChange={e=>setPaperForm({...paperForm, organizedBy: e.target.value})} required className="border p-2 text-sm rounded" />
              <select value={paperForm.level} onChange={e=>setPaperForm({...paperForm, level: e.target.value})} className="border p-2 text-sm rounded bg-white">
                <option value="I">International Conference (15 Pts)</option>
                <option value="N">National Level (10 Pts)</option>
                <option value="S">State Level (5 Pts)</option>
                <option value="R">Regional Level (3 Pts)</option>
                <option value="C">College Level (2 Pts)</option>
              </select>
              <input type="number" placeholder="Self API Score *" value={paperForm.selfScore} onChange={e=>setPaperForm({...paperForm, selfScore: e.target.value})} required className="border p-2 text-sm rounded" />
              <button type="submit" className="bg-red-600 text-white text-sm font-semibold rounded p-2 hover:bg-red-700">Add Paper Presentation</button>
            </form>
            <table className="w-full border-collapse border border-black text-xs text-center mt-4">
              <thead>
                <tr className="bg-gray-50">
                  <th className="border border-black p-2">Paper Title</th>
                  <th className="border border-black p-2">Conference</th>
                  <th className="border border-black p-2">Level</th>
                  <th className="border border-black p-2">Score</th>
                  <th className="border border-black p-2">Actions</th>
                </tr>
              </thead>
              <tbody>
                {(!data.papersPresented || data.papersPresented.length === 0) ? (
                  <tr><td colSpan="5" className="border border-black p-3 text-gray-400 italic">No presentations logged.</td></tr>
                ) : (
                  (data.papersPresented || []).map(p => (
                    <tr key={p.id}>
                      <td className="border border-black p-2 text-left">
                        <div className="font-semibold">{p.titleOfPaper}</div>
                        {p.filepath && (
                          <a 
                            href={`${API_BASE}${p.filepath}`} 
                            target="_blank" 
                            rel="noreferrer"
                            className="text-xs text-red-600 hover:underline inline-flex items-center mt-1 font-bold font-sans"
                          >
                            <span className="mr-1">📄</span> View Certificate ({p.filename || 'Certificate'})
                          </a>
                        )}
                      </td>
                      <td className="border border-black p-2">{p.titleOfConference}</td>
                      <td className="border border-black p-2 text-center">{p.level === 'I' ? 'Int' : p.level === 'N' ? 'Nat' : 'State/Univ'}</td>
                      <td className="border border-black p-2 font-bold">{p.selfScore}</td>
                      <td className="border border-black p-1">
                        <button onClick={() => deleteCategoryIIIItem('paper', p.id)} className="text-red-600 hover:underline">Delete</button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'lectures' && (
          <div className="space-y-6">
            <h5 className="font-bold border-b pb-2 text-md">III (E)(iii): Invited Lectures / Keynote Talks</h5>
            <MarkingCriteriaBadge
              title="III (E)(iii) Invited Lectures Criteria"
              criteriaList={[
                { level: 'International Level Keynote / Lecture', marks: '10 Marks / lecture' },
                { level: 'National Level Invited Talk', marks: '5 Marks / lecture' },
                { level: 'State / University Level Talk', marks: '3 Marks / lecture' }
              ]}
            />
            <form onSubmit={(e) => handleItemSubmit(e, 'lecture', lectureForm, setLectureForm)} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input type="text" placeholder="Lecture Title *" value={lectureForm.titleOfLecture} onChange={e=>setLectureForm({...lectureForm, titleOfLecture: e.target.value})} required className="border p-2 text-sm rounded" />
              <input type="text" placeholder="Conference / Programme Title *" value={lectureForm.titleOfConference} onChange={e=>setLectureForm({...lectureForm, titleOfConference: e.target.value})} required className="border p-2 text-sm rounded" />
              <input type="text" placeholder="Organized By *" value={lectureForm.organizedBy} onChange={e=>setLectureForm({...lectureForm, organizedBy: e.target.value})} required className="border p-2 text-sm rounded" />
              <select value={lectureForm.level} onChange={e=>setLectureForm({...lectureForm, level: e.target.value})} className="border p-2 text-sm rounded bg-white">
                <option value="I">International Level</option>
                <option value="N">National Level</option>
                <option value="S">State Level</option>
                <option value="R">Regional Level</option>
                <option value="C">College Level</option>
              </select>
              <input type="number" placeholder="Self API Score *" value={lectureForm.selfScore} onChange={e=>setLectureForm({...lectureForm, selfScore: e.target.value})} required className="border p-2 text-sm rounded" />
              <button type="submit" className="bg-red-600 text-white text-sm font-semibold rounded p-2 hover:bg-red-700">Add Invited Lecture</button>
            </form>
            <table className="w-full border-collapse border border-black text-xs text-center mt-4">
              <thead>
                <tr className="bg-gray-50">
                  <th className="border border-black p-2">Lecture Title</th>
                  <th className="border border-black p-2">Programme/Conference</th>
                  <th className="border border-black p-2">Level</th>
                  <th className="border border-black p-2">Score</th>
                  <th className="border border-black p-2">Actions</th>
                </tr>
              </thead>
              <tbody>
                {(!data.invitedLectures || data.invitedLectures.length === 0) ? (
                  <tr><td colSpan="5" className="border border-black p-3 text-gray-400 italic">No lectures logged.</td></tr>
                ) : (
                  (data.invitedLectures || []).map(l => (
                    <tr key={l.id}>
                      <td className="border border-black p-2 text-left">{l.titleOfLecture}</td>
                      <td className="border border-black p-2">{l.titleOfConference}</td>
                      <td className="border border-black p-2 text-center">{l.level === 'I' ? 'Int' : l.level === 'N' ? 'Nat' : 'State/Univ'}</td>
                      <td className="border border-black p-2 font-bold">{l.selfScore}</td>
                      <td className="border border-black p-1">
                        <button onClick={() => deleteCategoryIIIItem('lecture', l.id)} className="text-red-600 hover:underline">Delete</button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        {activeTab === 'awards' && (
          <div className="space-y-6">
            <h5 className="font-bold border-b pb-2 text-md">III (F): Awards, Fellowships, Patents</h5>
            <MarkingCriteriaBadge
              title="III (F) Awards & Patents Criteria"
              criteriaList={[
                { level: 'International Award / Fellowship', marks: '50 Marks / award' },
                { level: 'National Award', marks: '25 Marks / award' },
                { level: 'Patent Granted', marks: '30 Marks / patent' },
                { level: 'Patent Published / Filed', marks: '15 Marks / patent' }
              ]}
            />
            <form onSubmit={(e) => handleItemSubmit(e, 'award', awardForm, setAwardForm)} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <input type="text" placeholder="Award Name *" value={awardForm.awardName} onChange={e=>setAwardForm({...awardForm, awardName: e.target.value})} required className="border p-2 text-sm rounded" />
              <input type="text" placeholder="Fellowship / Patent Title" value={awardForm.fellowshipPostDoc} onChange={e=>setAwardForm({...awardForm, fellowshipPostDoc: e.target.value})} className="border p-2 text-sm rounded" />
              <input type="text" placeholder="Awarding Agency *" value={awardForm.agency} onChange={e=>setAwardForm({...awardForm, agency: e.target.value})} required className="border p-2 text-sm rounded" />
              <select value={awardForm.level} onChange={e=>setAwardForm({...awardForm, level: e.target.value})} className="border p-2 text-sm rounded bg-white">
                <option value="I">International Level</option>
                <option value="N">National Level</option>
                <option value="L">Local/State Level</option>
              </select>
              <select value={awardForm.disciplineSpecific} onChange={e=>setAwardForm({...awardForm, disciplineSpecific: e.target.value})} className="border p-2 text-sm rounded bg-white">
                <option value="No">Discipline Specific? No</option>
                <option value="Yes">Discipline Specific? Yes</option>
              </select>
              <input type="text" placeholder="Degree (if won, e.g. D.Sc, D.Litt)" value={awardForm.degreeWon} onChange={e=>setAwardForm({...awardForm, degreeWon: e.target.value})} className="border p-2 text-sm rounded" />
              <input type="number" placeholder="Self API Score *" value={awardForm.selfScore} onChange={e=>setAwardForm({...awardForm, selfScore: e.target.value})} required className="border p-2 text-sm rounded" />
              <button type="submit" className="bg-red-600 text-white text-sm font-semibold rounded p-2 hover:bg-red-700">Add Award/Patent</button>
            </form>
            <table className="w-full border-collapse border border-black text-xs text-center mt-4">
              <thead>
                <tr className="bg-gray-50">
                  <th className="border border-black p-2">Award/Patent Name</th>
                  <th className="border border-black p-2">Agency</th>
                  <th className="border border-black p-2">Level</th>
                  <th className="border border-black p-2">Score</th>
                  <th className="border border-black p-2">Actions</th>
                </tr>
              </thead>
              <tbody>
                {(!data.awardRecords || data.awardRecords.length === 0) ? (
                  <tr><td colSpan="5" className="border border-black p-3 text-gray-400 italic">No awards logged.</td></tr>
                ) : (
                  (data.awardRecords || []).map(a => (
                    <tr key={a.id}>
                      <td className="border border-black p-2 text-left"><strong>{a.awardName}</strong> {a.fellowshipPostDoc ? `(${a.fellowshipPostDoc})` : ''}</td>
                      <td className="border border-black p-2">{a.agency}</td>
                      <td className="border border-black p-2 text-center">{a.level === 'I' ? 'Int' : a.level === 'N' ? 'Nat' : 'Local'}</td>
                      <td className="border border-black p-2 font-bold">{a.selfScore}</td>
                      <td className="border border-black p-1">
                        <button onClick={() => deleteCategoryIIIItem('award', a.id)} className="text-red-600 hover:underline">Delete</button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* 3. Category III API Scores Summary Panel */}
      <div className="bg-white p-8 shadow-sm border border-gray-300 font-serif">
        <div className="flex items-center justify-between border-b pb-1 mb-3 bg-gray-50 p-2 border-black">
          <h5 className="font-bold text-md text-gray-900">Category III Score Summary Panel</h5>
          <button
            type="button"
            onClick={autoSelfEvaluateScore}
            className="bg-purple-700 hover:bg-purple-800 text-white text-xs font-bold px-3 py-1.5 rounded flex items-center gap-1 shadow-sm font-sans"
          >
            <Sparkles size={14} />
            <span>⚡ Auto-Calculate / Self-Evaluate Score</span>
          </button>
        </div>

        <table className="w-full border-collapse border border-black text-sm text-left font-sans">
          <thead>
            <tr className="bg-gray-100 text-center font-serif">
              <th className="border border-black p-2 w-12">Sr. No</th>
              <th className="border border-black p-2">Academic Contribution Group</th>
              <th className="border border-black p-2 w-32">Self-Appraisal Score</th>
              {isAdmin && <th className="border border-black p-2 w-28">Verified Score (Admin)</th>}
            </tr>
          </thead>
          <tbody>
            <tr>
              <td className="border border-black p-2 text-center">III (A)</td>
              <td className="border border-black p-2 font-semibold">Research Papers in Refereed Journals</td>
              <td className="border border-black p-2 text-center">
                <input type="number" name="cat3_a_self" value={scores.cat3_a_self} onChange={handleScoreChange} className="w-full text-center border p-1 rounded outline-none focus:ring-1 focus:ring-red-500 font-bold" />
              </td>
              {isAdmin && <td className="border border-black p-2 text-center bg-gray-50 text-gray-500 font-bold">{data.score?.cat3_a_verified || 0}</td>}
            </tr>
            <tr>
              <td className="border border-black p-2 text-center">III (B)</td>
              <td className="border border-black p-2 font-semibold">Books / Chapters other than Journals</td>
              <td className="border border-black p-2 text-center">
                <input type="number" name="cat3_b_self" value={scores.cat3_b_self} onChange={handleScoreChange} className="w-full text-center border p-1 rounded outline-none focus:ring-1 focus:ring-red-500 font-bold" />
              </td>
              {isAdmin && <td className="border border-black p-2 text-center bg-gray-50 text-gray-500 font-bold">{data.score?.cat3_b_verified || 0}</td>}
            </tr>
            <tr>
              <td className="border border-black p-2 text-center">III (C)</td>
              <td className="border border-black p-2 font-semibold">Sponsored Research Projects</td>
              <td className="border border-black p-2 text-center">
                <input type="number" name="cat3_c_self" value={scores.cat3_c_self} onChange={handleScoreChange} className="w-full text-center border p-1 rounded outline-none focus:ring-1 focus:ring-red-500 font-bold" />
              </td>
              {isAdmin && <td className="border border-black p-2 text-center bg-gray-50 text-gray-500 font-bold">{data.score?.cat3_c_verified || 0}</td>}
            </tr>
            <tr>
              <td className="border border-black p-2 text-center">III (D)</td>
              <td className="border border-black p-2 font-semibold">Research Guidance (Ph.D. / M.E.)</td>
              <td className="border border-black p-2 text-center">
                <input type="number" name="cat3_d_self" value={scores.cat3_d_self} onChange={handleScoreChange} className="w-full text-center border p-1 rounded outline-none focus:ring-1 focus:ring-red-500 font-bold" />
              </td>
              {isAdmin && <td className="border border-black p-2 text-center bg-gray-50 text-gray-500 font-bold">{data.score?.cat3_d_verified || 0}</td>}
            </tr>
            <tr>
              <td className="border border-black p-2 text-center">III (E)(i)</td>
              <td className="border border-black p-2 font-semibold">Refresher Courses, FDPs, workshops (organized/attended)</td>
              <td className="border border-black p-2 text-center">
                <input type="number" name="cat3_e_i_self" value={scores.cat3_e_i_self} onChange={handleScoreChange} className="w-full text-center border p-1 rounded outline-none focus:ring-1 focus:ring-red-500 font-bold" />
              </td>
              {isAdmin && <td className="border border-black p-2 text-center bg-gray-50 text-gray-500 font-bold">{data.score?.cat3_e_i_verified || 0}</td>}
            </tr>
            <tr>
              <td className="border border-black p-2 text-center">III (E)(ii)</td>
              <td className="border border-black p-2 font-semibold">Papers presented in Conferences / Seminars</td>
              <td className="border border-black p-2 text-center">
                <input type="number" name="cat3_e_ii_self" value={scores.cat3_e_ii_self} onChange={handleScoreChange} className="w-full text-center border p-1 rounded outline-none focus:ring-1 focus:ring-red-500 font-bold" />
              </td>
              {isAdmin && <td className="border border-black p-2 text-center bg-gray-50 text-gray-500 font-bold">{data.score?.cat3_e_ii_verified || 0}</td>}
            </tr>
            <tr>
              <td className="border border-black p-2 text-center">III (E)(iii)</td>
              <td className="border border-black p-2 font-semibold">Invited Lectures / Keynotes</td>
              <td className="border border-black p-2 text-center">
                <input type="number" name="cat3_e_iii_self" value={scores.cat3_e_iii_self} onChange={handleScoreChange} className="w-full text-center border p-1 rounded outline-none focus:ring-1 focus:ring-red-500 font-bold" />
              </td>
              {isAdmin && <td className="border border-black p-2 text-center bg-gray-50 text-gray-500 font-bold">{data.score?.cat3_e_iii_verified || 0}</td>}
            </tr>
            <tr>
              <td className="border border-black p-2 text-center">III (F)</td>
              <td className="border border-black p-2 font-semibold">Awards, Fellowships, Patents</td>
              <td className="border border-black p-2 text-center">
                <input type="number" name="cat3_f_self" value={scores.cat3_f_self} onChange={handleScoreChange} className="w-full text-center border p-1 rounded outline-none focus:ring-1 focus:ring-red-500 font-bold" />
              </td>
              {isAdmin && <td className="border border-black p-2 text-center bg-gray-50 text-gray-500 font-bold">{data.score?.cat3_f_verified || 0}</td>}
            </tr>
            <tr className="bg-red-50 border-t-2 border-black font-bold text-red-950">
              <td colSpan="2" className="border border-black p-2 text-right">TOTAL CATEGORY III SCORE:</td>
              <td className="border border-black p-2 text-center text-lg">{totalCat3Self}</td>
              {isAdmin && <td className="border border-black p-2 text-center text-lg bg-gray-100 text-gray-600">{data.score?.cat3_total_verified || 0}</td>}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
