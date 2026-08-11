import React, { useState, useEffect, useRef } from 'react';
import { useForm } from '../../context/FormContext';

export default function PartAForm() {
  const { data, saveProfile, loading } = useForm();
  const [localProfile, setLocalProfile] = useState({
    name: '',
    department: 'EXTC',
    designation: '',
    gradePay: '',
    dateOfLastPromotion: '',
    address: '',
    phone: '',
    qualification: '',
    freshQualifications: ''
  });

  const saveTimeoutRef = useRef(null);

  // Sync with loaded context data
  useEffect(() => {
    if (data && data.profile) {
      setLocalProfile({
        name: data.profile.name || '',
        department: data.profile.department || 'EXTC',
        designation: data.profile.designation || '',
        gradePay: data.profile.gradePay || '',
        dateOfLastPromotion: data.profile.dateOfLastPromotion || '',
        address: data.profile.address || '',
        phone: data.profile.phone || '',
        qualification: data.profile.qualification || '',
        freshQualifications: data.profile.freshQualifications || ''
      });
    }
  }, [data]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    const updatedProfile = { ...localProfile, [name]: value };
    setLocalProfile(updatedProfile);

    // Debounce save (1 second)
    if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
    saveTimeoutRef.current = setTimeout(() => {
      saveProfile(updatedProfile);
    }, 1000);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <span className="text-gray-500">Loading profile data...</span>
      </div>
    );
  }

  const isProfileComplete = !!(localProfile.name && localProfile.designation && localProfile.qualification);

  return (
    <div className="max-w-4xl mx-auto space-y-6 mt-6">
      {/* 📋 Form Instructions Banner */}
      <div className="bg-blue-50 border-l-4 border-blue-600 p-4 rounded-r-lg shadow-2xs font-sans text-xs text-blue-900 space-y-1">
        <h4 className="font-bold text-sm text-blue-950 flex items-center gap-1.5">
          <span>📋 Form Instructions & Guidelines — Part A</span>
          {isProfileComplete && (
            <span className="bg-emerald-100 text-emerald-800 text-[11px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
              ✅ Profile Completed
            </span>
          )}
        </h4>
        <p>
          1. Fill out all personal, contact, and academic designation details accurately as per Somaiya institute records.
        </p>
        <p>
          2. All inputs auto-save automatically 1 second after typing.
        </p>
      </div>

      <div className="bg-white text-black p-8 shadow-sm border border-gray-300 font-serif">
        <div className="text-center space-y-4 mb-8">
          <h1 className="text-xl font-bold">
            K.J. Somaiya Institute of Technology (KJSIT), Sion
          </h1>
          <h2 className="text-lg font-bold px-8 leading-snug">
            Performa for Annual Self-Assessment of Faculty based on Performance Based<br />
            Appraisal System
          </h2>
          <h3 className="text-md font-bold">
            Academic Year: <span className="underline">{data.academicYear?.label || '20__ to 20__'}</span>
          </h3>
          <h3 className="text-lg font-bold pt-4 flex items-center justify-center gap-2">
            <span>Part A : General Information</span>
            {isProfileComplete && <span className="text-emerald-600 font-bold">✅</span>}
          </h3>
        </div>

      <table className="w-full border-collapse border border-black text-sm">
        <tbody>
          <tr>
            <td className="border border-black p-3 font-semibold w-1/2 align-top">
              Name (In BLOCK letters)
            </td>
            <td className="border border-black p-3 align-top flex">
              <span className="mr-2 font-semibold">:</span>
              <input
                type="text"
                name="name"
                value={localProfile.name}
                onChange={handleChange}
                placeholder="e.g. DR. JOHN DOE"
                className="flex-1 outline-none bg-transparent uppercase font-bold"
              />
            </td>
          </tr>
          <tr>
            <td className="border border-black p-3 font-semibold w-1/2 align-top">
              Department to which you belong
            </td>
            <td className="border border-black p-3 align-top flex">
              <span className="mr-2 font-semibold">:</span>
              <select
                name="department"
                value={localProfile.department}
                onChange={handleChange}
                className="flex-1 outline-none bg-transparent"
              >
                <option value="EXTC">EXTC (Electronics & Telecommunication)</option>
              </select>
            </td>
          </tr>
          <tr>
            <td className="border border-black p-3 font-semibold w-1/2 align-top">
              Current designation and grade pay
            </td>
            <td className="border border-black p-3 align-top flex gap-2">
              <span className="mr-1 font-semibold">:</span>
              <select
                name="designation"
                value={localProfile.designation}
                onChange={handleChange}
                className="w-1/2 outline-none bg-transparent border-r border-gray-200"
              >
                <option value="">Select Designation</option>
                <option value="Professor">Professor</option>
                <option value="Associate Professor">Associate Professor</option>
                <option value="Assistant Professor">Assistant Professor</option>
                <option value="Lecturer">Lecturer</option>
              </select>
              <input
                type="text"
                name="gradePay"
                value={localProfile.gradePay}
                onChange={handleChange}
                placeholder="Grade Pay (e.g. 9000)"
                className="w-1/2 outline-none bg-transparent"
              />
            </td>
          </tr>
          <tr>
            <td className="border border-black p-3 font-semibold w-1/2 align-top">
              Date of last promotion
            </td>
            <td className="border border-black p-3 align-top flex">
              <span className="mr-2 font-semibold">:</span>
              <input
                type="text"
                name="dateOfLastPromotion"
                value={localProfile.dateOfLastPromotion}
                onChange={handleChange}
                placeholder="e.g. 15-08-2024"
                className="flex-1 outline-none bg-transparent"
              />
            </td>
          </tr>
          <tr>
            <td className="border border-black p-3 font-semibold w-1/2 align-top h-32">
              Address for correspondence
            </td>
            <td className="border border-black p-3 align-top flex h-full">
              <span className="mr-2 font-semibold">:</span>
              <textarea
                name="address"
                value={localProfile.address}
                onChange={handleChange}
                placeholder="Enter postal address..."
                className="flex-1 outline-none bg-transparent resize-none h-full"
                rows="4"
              ></textarea>
            </td>
          </tr>
          <tr>
            <td className="border border-black p-3 font-semibold w-1/2 align-top">
              Highest academic qualification
            </td>
            <td className="border border-black p-3 align-top flex">
              <span className="mr-2 font-semibold">:</span>
              <input
                type="text"
                name="qualification"
                value={localProfile.qualification}
                onChange={handleChange}
                placeholder="e.g. Ph.D., M.Tech"
                className="flex-1 outline-none bg-transparent"
              />
            </td>
          </tr>
          <tr>
            <td className="border border-black p-3 font-semibold w-1/2 align-top">
              Telephone No / Mobile No
            </td>
            <td className="border border-black p-3 align-top flex">
              <span className="mr-2 font-semibold">:</span>
              <input
                type="tel"
                name="phone"
                value={localProfile.phone}
                onChange={handleChange}
                placeholder="e.g. 9876543210"
                className="flex-1 outline-none bg-transparent"
              />
            </td>
          </tr>
          <tr>
            <td className="border border-black p-3 font-semibold w-1/2 align-top h-24">
              Whether acquired any degrees or fresh<br />qualifications during the year
            </td>
            <td className="border border-black p-3 align-top flex h-full">
              <span className="mr-2 font-semibold">:</span>
              <textarea
                name="freshQualifications"
                value={localProfile.freshQualifications}
                onChange={handleChange}
                placeholder="Detail any new degrees won, certifications, or diplomas acquired..."
                className="flex-1 outline-none bg-transparent resize-none h-full"
                rows="3"
              ></textarea>
            </td>
          </tr>
        </tbody>
      </table>

      <div className="mt-6 text-sm text-gray-500 font-sans italic text-center">
        Note: The form auto-saves your changes to the server within 1 second of typing. Check status at the top right of the screen.
      </div>
    </div>
    </div>
  );
}
