import React, { useState } from 'react';
import { Award, Info, ChevronDown, ChevronUp, CheckCircle2 } from 'lucide-react';

export default function MarkingCriteriaBadge({ title, criteriaList, maxMarks }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="bg-gradient-to-r from-red-50 to-orange-50 border border-red-200 rounded-lg p-3 my-3 font-sans">
      <div 
        className="flex items-center justify-between cursor-pointer select-none"
        onClick={() => setIsOpen(!isOpen)}
      >
        <div className="flex items-center space-x-2">
          <div className="p-1.5 bg-red-600 text-white rounded-md">
            <Award size={16} />
          </div>
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-red-900 block">
              Marking Scheme & Criteria
            </span>
            <span className="text-xs text-gray-700 font-semibold">
              {title} {maxMarks ? `(Max Score: ${maxMarks} Marks)` : ''}
            </span>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <span className="text-[11px] font-bold text-red-700 bg-white border border-red-300 px-2 py-0.5 rounded-full">
            {isOpen ? 'Hide Rules' : 'View Scheme breakdown'}
          </span>
          {isOpen ? <ChevronUp size={16} className="text-red-700" /> : <ChevronDown size={16} className="text-red-700" />}
        </div>
      </div>

      {isOpen && (
        <div className="mt-3 pt-3 border-t border-red-200 grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
          {criteriaList.map((item, idx) => (
            <div key={idx} className="flex items-start space-x-2 bg-white p-2 rounded border border-red-100 shadow-2xs">
              <CheckCircle2 size={14} className="text-emerald-600 mt-0.5 flex-shrink-0" />
              <div>
                <span className="font-bold text-gray-900">{item.level || item.category}: </span>
                <span className="text-red-700 font-extrabold">{item.marks} Marks</span>
                {item.note && <span className="text-gray-500 block text-[11px]">{item.note}</span>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
