import React, { useState } from 'react';
import {
  getUsers,
  getScholarshipApplications,
  getDormRooms,
  getDisciplinaryRecords,
  getAppointments,
  deleteStudentRecord,
} from '../../services/storage';
import { User } from '../../types';
import { Modal } from '../common/Modal';
import { ConfirmModal } from '../common/ConfirmModal';
import { CollegeLogo } from '../common/CollegeLogo';
import { Users, Eye, Search, Award, Home, AlertOctagon, Calendar, Printer, Trash2 } from 'lucide-react';

export const StudentRecordsModule: React.FC = () => {
  const [students, setStudents] = useState(() => getUsers().filter((u) => u.role === 'STUDENT'));
  const [selectedStudent, setSelectedStudent] = useState<User | null>(null);
  const [search, setSearch] = useState('');
  const [showConfirmDelete, setShowConfirmDelete] = useState(false);

  const refreshStudents = () => {
    setStudents(getUsers().filter((u) => u.role === 'STUDENT'));
  };

  const filteredStudents = students.filter(
    (s) =>
      s.fullName.toLowerCase().includes(search.toLowerCase()) ||
      s.studentId?.toLowerCase().includes(search.toLowerCase()) ||
      s.course?.toLowerCase().includes(search.toLowerCase())
  );

  const getStudentHistory = (sId: string) => {
    const scholarships = getScholarshipApplications().filter((a) => a.studentId === sId);
    const dormRooms = getDormRooms().filter((r) => r.residents.some((res) => res.studentId === sId));
    const offenses = getDisciplinaryRecords().filter((d) => d.studentId === sId);
    const appointments = getAppointments().filter((a) => a.studentId === sId);

    return { scholarships, dormRooms, offenses, appointments };
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xs p-5">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-100 pb-3 mb-4">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-indigo-100 text-indigo-700 rounded-xl">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">Comprehensive Student Directory</h3>
              <p className="text-[11px] text-slate-500">Master roster of enrolled students & OSAS history</p>
            </div>
          </div>
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search student ID, name, course..."
              className="w-full pl-9 pr-3 py-1.5 text-xs border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            />
          </div>
        </div>

        {/* Student List Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider border-b border-slate-200">
                <th className="p-3">Student Name</th>
                <th className="p-3">Student ID</th>
                <th className="p-3">Course / Program</th>
                <th className="p-3">Year Level</th>
                <th className="p-3">Email</th>
                <th className="p-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {filteredStudents.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="p-3 flex items-center gap-2.5">
                    <img src={s.avatarUrl} alt={s.fullName} className="w-8 h-8 rounded-full object-cover ring-1 ring-slate-200" />
                    <span className="font-bold text-slate-900">{s.fullName}</span>
                  </td>
                  <td className="p-3 font-mono text-[11px] font-bold text-slate-500">{s.studentId}</td>
                  <td className="p-3 text-slate-800 font-medium">{s.course}</td>
                  <td className="p-3 text-slate-600">{s.yearLevel}</td>
                  <td className="p-3 text-slate-500 font-mono text-[11px]">{s.email}</td>
                  <td className="p-3 text-right">
                    <button
                      onClick={() => setSelectedStudent(s)}
                      className="px-3 py-1 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 font-bold rounded-lg transition-colors inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" /> View Profile
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Comprehensive Student Profile Detailed Modal */}
      {selectedStudent && (
        <Modal
          isOpen={true}
          onClose={() => setSelectedStudent(null)}
          title={`Detailed Student Profile - ${selectedStudent.fullName}`}
          subtitle={`Student ID: ${selectedStudent.studentId || selectedStudent.id}`}
          maxWidth="2xl"
        >
          {(() => {
            const history = getStudentHistory(selectedStudent.studentId || selectedStudent.id);
            return (
              <div className="space-y-4 text-xs">
                {/* Print Action & Official Letterhead Header */}
                <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                  <div className="flex items-center gap-3">
                    <CollegeLogo size="lg" />
                    <div>
                      <h4 className="text-xs font-black text-slate-900 uppercase tracking-wide">Dingalan Community College</h4>
                      <p className="text-[10px] font-extrabold text-blue-800 uppercase tracking-wider">Office of Student Affairs & Services</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={handlePrint}
                      className="px-3 py-1.5 bg-slate-900 text-white font-bold text-xs rounded-xl hover:bg-slate-800 transition-colors flex items-center gap-1.5 cursor-pointer shadow-xs"
                    >
                      <Printer className="w-3.5 h-3.5" /> Print Profile Record
                    </button>
                    <button
                      onClick={() => setShowConfirmDelete(true)}
                      className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer shadow-xs"
                    >
                      <Trash2 className="w-3.5 h-3.5" /> Delete Record
                    </button>
                  </div>
                </div>

                {/* Header info */}
                <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-200">
                  <img
                    src={selectedStudent.avatarUrl}
                    alt={selectedStudent.fullName}
                    className="w-16 h-16 rounded-full object-cover ring-4 ring-indigo-500/30"
                  />
                  <div>
                    <h3 className="text-sm font-extrabold text-slate-900">{selectedStudent.fullName}</h3>
                    <p className="text-[11px] text-slate-500 font-mono">ID: {selectedStudent.studentId} • {selectedStudent.email}</p>
                    <p className="text-xs text-indigo-700 font-bold mt-0.5">
                      {selectedStudent.course} ({selectedStudent.yearLevel})
                    </p>
                  </div>
                </div>

                {/* Scholarships section */}
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                    <Award className="w-4 h-4 text-amber-600" /> Scholarship Applications & Grants
                  </div>
                  {history.scholarships.length === 0 ? (
                    <p className="text-slate-400 text-[11px] italic">No scholarship applications recorded.</p>
                  ) : (
                    history.scholarships.map((sch) => (
                      <div key={sch.id} className="p-2.5 bg-white rounded-lg border border-slate-200 flex items-center justify-between text-xs">
                        <span className="font-medium text-slate-800">{sch.scholarshipTitle}</span>
                        <span className="font-bold px-2 py-0.5 rounded text-[10px] bg-amber-50 text-amber-800 border border-amber-200">
                          {sch.status}
                        </span>
                      </div>
                    ))
                  )}
                </div>

                {/* Dormitory section */}
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                    <Home className="w-4 h-4 text-emerald-600" /> Dormitory Residence Assignment
                  </div>
                  {history.dormRooms.length === 0 ? (
                    <p className="text-slate-400 text-[11px] italic">Not residing in university dormitory.</p>
                  ) : (
                    history.dormRooms.map((room) => (
                      <div key={room.id} className="p-2.5 bg-white rounded-lg border border-slate-200 font-medium text-xs text-slate-800">
                        Assigned to: <span className="font-bold text-emerald-700">{room.roomNumber}</span> ({room.floor})
                      </div>
                    ))
                  )}
                </div>

                {/* Disciplinary offenses section */}
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                    <AlertOctagon className="w-4 h-4 text-red-600" /> Disciplinary Records & Sanctions
                  </div>
                  {history.offenses.length === 0 ? (
                    <p className="text-slate-500 font-medium text-[11px] flex items-center gap-1">
                      <span className="text-emerald-600 font-bold">✓</span> Clean record. No disciplinary violations.
                    </p>
                  ) : (
                    history.offenses.map((off) => (
                      <div key={off.id} className="p-2.5 bg-white rounded-lg border border-slate-200 text-xs text-slate-700 space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-slate-900">{off.offenseType}</span>
                          <span className="text-[10px] font-bold px-2 py-0.5 bg-red-50 text-red-700 rounded border border-red-200">
                            Sanction: {off.sanction}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500">{off.description}</p>
                      </div>
                    ))
                  )}
                </div>

                {/* Appointments history section */}
                <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-slate-800">
                    <Calendar className="w-4 h-4 text-blue-600" /> Appointments & Counseling History
                  </div>
                  {history.appointments.length === 0 ? (
                    <p className="text-slate-400 text-[11px] italic">No appointment history.</p>
                  ) : (
                    history.appointments.map((app) => (
                      <div key={app.id} className="p-2.5 bg-white rounded-lg border border-slate-200 flex items-center justify-between text-xs">
                        <span className="font-medium text-slate-800">{app.description} ({app.preferredDate})</span>
                        <span className="font-bold px-2 py-0.5 rounded text-[10px] bg-blue-50 text-blue-800 border border-blue-200">
                          {app.status}
                        </span>
                      </div>
                    ))
                  )}
                </div>
              </div>
            );
          })()}
        </Modal>
      )}

      {/* Confirm Student Record Deletion Modal */}
      {selectedStudent && (
        <ConfirmModal
          isOpen={showConfirmDelete}
          onClose={() => setShowConfirmDelete(false)}
          onConfirm={() => {
            deleteStudentRecord(selectedStudent.id, 'Avliccon Alpuerto (Admin)');
            setShowConfirmDelete(false);
            setSelectedStudent(null);
            refreshStudents();
          }}
          title={`Confirm Student Record Deletion: ${selectedStudent.fullName}`}
          message={`Are you sure you want to delete and archive the profile record for ${selectedStudent.fullName} (${selectedStudent.studentId})? This will move the record to the System Settings Archive Vault.`}
          confirmText="Yes, Delete & Archive Record"
          cancelText="Cancel"
          type="danger"
        />
      )}
    </div>
  );
};

