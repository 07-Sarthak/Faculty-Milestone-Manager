import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import axios from 'axios';
import { useToast } from './ToastContext';

import { API_BASE } from '../api/config';

const FormContext = createContext(null);

// Configure axios default base URL to refer to the Express backend
const API = axios.create({
  baseURL: API_BASE,
  withCredentials: true
});

API.interceptors.request.use((config) => {
  const token = localStorage.getItem('fmm_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});


export const useForm = () => useContext(FormContext);

export function FormProvider({ children }) {
  const toast = useToast();
  const isFirstRender = useRef(true);

  const [data, setData] = useState({
    profile: null,
    teachingRecords: [],
    workRecords: [],
    activities: [],
    publications: [],
    bookChapters: [],
    researchProjects: [],
    researchGuidance: [],
    fdpRecords: [],
    papersPresented: [],
    invitedLectures: [],
    awardRecords: [],
    score: null,
    academicYear: { id: 1, label: '2025-26', isActive: true },
    allYears: [{ id: 1, label: '2025-26', isActive: true }]
  });

  const [loading, setLoading] = useState(true);
  const [saveStatus, setSaveStatus] = useState('saved'); // 'saved', 'saving', 'error'
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    if (saveStatus === 'saved') {
      toast.success('Appraisal milestones updated & saved!');
    } else if (saveStatus === 'error') {
      toast.error('Failed to save changes. Please check connection.');
    }
  }, [saveStatus]);

  // Fetch all appraisal data
  const fetchData = async (yearId = null) => {
    setLoading(true);
    try {
      const url = yearId
        ? `${API_BASE}/api/appraisal/summary?yearId=${yearId}`
        : `${API_BASE}/api/appraisal/summary`;
      const res = await API.get(url);
      if (res.data) {
        setData(res.data);
      }
    } catch (err) {
      console.error('Error fetching appraisal data', err);
      setErrorMsg('Failed to load appraisal data. Please make sure you are logged in.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // Only fetch on mount if user is already logged in (has token in localStorage)
    // This handles page refreshes. For fresh logins, ProtectedRoute will trigger fetchData.
    const token = localStorage.getItem('fmm_token');
    if (token) {
      fetchData();
    } else {
      setLoading(false);
    }
  }, []);

  // Autosave helper for profile
  const saveProfile = useCallback(async (profileData) => {
    setSaveStatus('saving');
    try {
      const res = await API.post(`${API_BASE}/faculty/part-a/autosave`, profileData);
      if (res.data && res.data.success) {
        setData(prev => ({ ...prev, profile: res.data.profile }));
        setSaveStatus('saved');
      } else {
        setSaveStatus('error');
      }
    } catch (err) {
      console.error(err);
      setSaveStatus('error');
    }
  }, []);

  // Save/Update Teaching Record
  const saveTeachingRecord = async (record) => {
    setSaveStatus('saving');
    try {
      const res = await API.post(`${API_BASE}/api/appraisal/part-b`, record);
      if (res.data && res.data.success) {
        await fetchData(data.academicYear?.id);
        setSaveStatus('saved');
      } else {
        setSaveStatus('error');
      }
    } catch (err) {
      console.error(err);
      setSaveStatus('error');
    }
  };

  // Delete Teaching Record
  const deleteTeachingRecord = async (id) => {
    setSaveStatus('saving');
    try {
      await API.post(`${API_BASE}/api/appraisal/part-b/${id}/delete`);
      await fetchData(data.academicYear?.id);
      setSaveStatus('saved');
    } catch (err) {
      console.error(err);
      setSaveStatus('error');
    }
  };

  // Save Category II Activities & Scores
  const saveCategoryII = async (activity, appraisalScores) => {
    setSaveStatus('saving');
    try {
      const res = await API.post(`${API_BASE}/api/appraisal/part-c`, { activity, appraisalScores });
      if (res.data && res.data.success) {
        await fetchData(data.academicYear?.id);
        setSaveStatus('saved');
      } else {
        setSaveStatus('error');
      }
    } catch (err) {
      console.error(err);
      setSaveStatus('error');
    }
  };

  // Save/Delete for Category III Tables
  const saveCategoryIIIItem = async (table, item) => {
    setSaveStatus('saving');
    try {
      const res = await API.post(`${API_BASE}/api/appraisal/part-d/${table}`, item);
      if (res.data && res.data.success) {
        await fetchData(data.academicYear?.id);
        setSaveStatus('saved');
      } else {
        setSaveStatus('error');
      }
    } catch (err) {
      console.error(err);
      setSaveStatus('error');
    }
  };

  const deleteCategoryIIIItem = async (table, id) => {
    setSaveStatus('saving');
    try {
      await API.post(`${API_BASE}/api/appraisal/part-d/${table}/${id}/delete`);
      await fetchData(data.academicYear?.id);
      setSaveStatus('saved');
    } catch (err) {
      console.error(err);
      setSaveStatus('error');
    }
  };

  // Save overall scores & HOD/Principal sign-offs
  const saveAppraisalScores = async (scores) => {
    setSaveStatus('saving');
    try {
      const res = await API.post(`${API_BASE}/api/appraisal/scores`, scores);
      if (res.data && res.data.success) {
        setData(prev => ({ ...prev, score: res.data.score }));
        setSaveStatus('saved');
      } else {
        setSaveStatus('error');
      }
    } catch (err) {
      console.error(err);
      setSaveStatus('error');
    }
  };

  return (
    <FormContext.Provider value={{
      data,
      loading,
      saveStatus,
      errorMsg,
      fetchData,
      saveProfile,
      saveTeachingRecord,
      deleteTeachingRecord,
      saveCategoryII,
      saveCategoryIIIItem,
      deleteCategoryIIIItem,
      saveAppraisalScores
    }}>
      {children}
    </FormContext.Provider>
  );
}
