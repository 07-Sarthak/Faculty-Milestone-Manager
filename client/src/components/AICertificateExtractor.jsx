import React, { useState } from 'react';
import { Bot, Upload, Sparkles, CheckCircle, FileText, Loader2 } from 'lucide-react';
import axios from 'axios';

import { API_BASE } from '../api/config';

export default function AICertificateExtractor({ onExtractedData }) {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [extractedResult, setExtractedResult] = useState(null);
  const [error, setError] = useState('');

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setExtractedResult(null);
      setError('');
    }
  };

  const handleExtract = async () => {
    if (!file) {
      setError('Please select a certificate file (PDF/Image) first.');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const formData = new FormData();
      formData.append('certificate', file);

      const res = await axios.post(`${API_BASE}/api/ai/extract-certificate`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        withCredentials: true
      });

      if (res.data && res.data.success) {
        setExtractedResult(res.data.data);
      } else {
        setError(res.data?.error || 'Failed to extract certificate details.');
      }
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.error || err.message || 'Error processing file with AI.');
    } finally {
      setLoading(false);
    }
  };

  const handleApplyData = () => {
    if (extractedResult && onExtractedData) {
      onExtractedData(extractedResult);
    }
  };

  return (
    <div className="bg-gradient-to-r from-purple-50 via-indigo-50 to-blue-50 border border-purple-200 rounded-xl p-5 mb-6 font-sans shadow-sm">
      <div className="flex items-center space-x-3 mb-3">
        <div className="p-2 bg-purple-600 text-white rounded-lg shadow-sm">
          <Bot size={20} />
        </div>
        <div>
          <h4 className="text-sm font-extrabold text-purple-950 flex items-center gap-1.5">
            AI Certificate Data Extractor
            <span className="bg-purple-200 text-purple-800 text-[10px] uppercase font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
              <Sparkles size={10} /> Smart OCR
            </span>
          </h4>
          <p className="text-xs text-purple-800">
            Upload your FDP or Conference certificate PDF/Image to auto-extract details and calculate marks.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center mt-3">
        <div className="md:col-span-2">
          <input
            type="file"
            accept=".pdf,.png,.jpg,.jpeg"
            onChange={handleFileChange}
            className="w-full text-xs text-gray-600 file:mr-3 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-purple-600 file:text-white hover:file:bg-purple-700 cursor-pointer bg-white border border-purple-200 rounded-lg p-1"
          />
          {file && (
            <div className="mt-1 text-[11px] text-purple-900 flex items-center font-medium">
              <FileText size={12} className="mr-1 text-purple-600" /> Selected: {file.name}
            </div>
          )}
        </div>

        <div>
          <button
            type="button"
            onClick={handleExtract}
            disabled={loading || !file}
            className="w-full bg-purple-700 hover:bg-purple-800 text-white text-xs font-bold py-2.5 px-4 rounded-lg flex items-center justify-center space-x-2 transition-all disabled:opacity-50 shadow-sm"
          >
            {loading ? (
              <>
                <Loader2 size={14} className="animate-spin" />
                <span>AI Parsing File...</span>
              </>
            ) : (
              <>
                <Sparkles size={14} />
                <span>Extract Data with AI</span>
              </>
            )}
          </button>
        </div>
      </div>

      {error && (
        <div className="mt-2 text-xs text-red-600 bg-red-50 p-2 rounded border border-red-200">
          {error}
        </div>
      )}

      {extractedResult && (
        <div className="mt-4 pt-4 border-t border-purple-200 bg-white p-4 rounded-lg border shadow-xs space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-emerald-700 flex items-center gap-1">
              <CheckCircle size={14} /> AI Data Extraction Successful (Confidence: {extractedResult.confidence})
            </span>
            <span className="text-[10px] font-bold text-purple-700 bg-purple-100 px-2 py-0.5 rounded">
              {extractedResult.parsedByAI ? 'Parsed by AI ✅' : 'Basic Parse ⚠️'}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
            <div>
              <span className="text-gray-500 block text-[11px]">Title / Programme:</span>
              <span className="font-bold text-gray-900">{extractedResult.title || '—'}</span>
            </div>
            <div>
              <span className="text-gray-500 block text-[11px]">Organized By:</span>
              <span className="font-bold text-gray-900">{extractedResult.organizedBy || '—'}</span>
            </div>
            {extractedResult.recipientName && (
              <div>
                <span className="text-gray-500 block text-[11px]">Recipient Name:</span>
                <span className="font-bold text-gray-900">{extractedResult.recipientName}</span>
              </div>
            )}
            {extractedResult.date && (
              <div>
                <span className="text-gray-500 block text-[11px]">Date:</span>
                <span className="font-bold text-gray-900">{extractedResult.date}</span>
              </div>
            )}
            <div>
              <span className="text-gray-500 block text-[11px]">Duration:</span>
              <span className="font-bold text-gray-900">{extractedResult.duration || '—'}</span>
            </div>
            {extractedResult.level && (
              <div>
                <span className="text-gray-500 block text-[11px]">Level:</span>
                <span className="font-bold text-gray-900">{extractedResult.level}</span>
              </div>
            )}
            {extractedResult.certificateType && (
              <div>
                <span className="text-gray-500 block text-[11px]">Certificate Type:</span>
                <span className="font-bold text-gray-900">{extractedResult.certificateType}</span>
              </div>
            )}
            <div>
              <span className="text-gray-500 block text-[11px]">Suggested API Score:</span>
              <span className="font-extrabold text-emerald-700">{extractedResult.suggestedScore} Marks</span>
            </div>
          </div>

          <div className="pt-2 flex justify-end">
            <button
              type="button"
              onClick={handleApplyData}
              className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-4 py-2 rounded-lg flex items-center space-x-1.5 shadow-sm"
            >
              <CheckCircle size={14} />
              <span>Auto-Fill Form with AI Extracted Data</span>
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
