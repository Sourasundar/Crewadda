import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Tooltip } from '../common/Tooltip';
import { 
  Pill, 
  Calendar, 
  User, 
  Building, 
  Eye, 
  EyeOff, 
  Lock, 
  FileText, 
  Paperclip, 
  Search, 
  Filter, 
  Clock, 
  ShieldCheck, 
  Plus, 
  LayoutList, 
  GitCommitHorizontal,
  ChevronRight,
  Sparkles
} from 'lucide-react';

export function MedicalRecordTimeline() {
  const { records, handleToggleVisibility, setIsAddRecordModalOpen } = useAuth();

  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState('timeline'); // 'timeline' | 'table'
  const [previewAttachment, setPreviewAttachment] = useState(null);

  const categories = ['All', 'Cardiology', 'Pulmonology', 'Orthopedics', 'Endocrinology', 'General Medicine', 'Confidential'];

  const filteredRecords = records.filter(record => {
    const matchesCategory = selectedCategory === 'All' || record.category === selectedCategory;
    const matchesSearch = 
      record.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      record.medicine.toLowerCase().includes(searchQuery.toLowerCase()) ||
      record.prescribedBy.toLowerCase().includes(searchQuery.toLowerCase()) ||
      record.facility.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="space-y-6">
      
      {/* Search & Category Filter Toolbar */}
      <div className="p-4 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
        
        {/* Category Pills */}
        <div className="flex items-center space-x-1.5 overflow-x-auto w-full md:w-auto pb-2 md:pb-0 no-scrollbar">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                selectedCategory === cat
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Right Controls: Search, View Mode Toggle, Add Record CTA */}
        <div className="flex items-center space-x-3 w-full md:w-auto justify-end">
          
          {/* Search Input */}
          <div className="relative flex-1 md:w-60">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search record or doctor..."
              className="w-full pl-9 pr-3 py-1.5 bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* View Mode Toggle */}
          <div className="p-1 bg-slate-100 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 flex items-center shrink-0">
            <button
              onClick={() => setViewMode('timeline')}
              className={`p-1.5 rounded-lg text-xs transition-colors ${
                viewMode === 'timeline'
                  ? 'bg-white dark:bg-slate-900 text-blue-600 shadow-sm'
                  : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
              }`}
              title="Timeline View"
            >
              <GitCommitHorizontal className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`p-1.5 rounded-lg text-xs transition-colors ${
                viewMode === 'table'
                  ? 'bg-white dark:bg-slate-900 text-blue-600 shadow-sm'
                  : 'text-slate-400 hover:text-slate-700 dark:hover:text-slate-200'
              }`}
              title="Table View"
            >
              <LayoutList className="w-4 h-4" />
            </button>
          </div>

          {/* Add Record Button */}
          <button
            onClick={() => setIsAddRecordModalOpen(true)}
            className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl shadow-md shadow-blue-600/20 transition-all flex items-center space-x-1.5 shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">Add Record</span>
          </button>

        </div>
      </div>

      {/* Main Content Area */}
      {filteredRecords.length === 0 ? (
        <div className="text-center py-16 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-8">
          <div className="w-12 h-12 mx-auto mb-3 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center">
            <Pill className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-slate-900 dark:text-white">No medical records found</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto">
            Try adjusting your category filter or search query, or add a new encrypted record.
          </p>
        </div>
      ) : viewMode === 'timeline' ? (
        
        /* TIMELINE VIEW */
        <div className="relative border-l-2 border-slate-200 dark:border-slate-800 ml-4 sm:ml-8 space-y-8 pl-6 sm:pl-8 py-2">
          {filteredRecords.map((record) => (
            <div key={record.id} className="relative group">
              
              {/* Timeline Dot Icon */}
              <div className={`absolute -left-[31px] sm:-left-[39px] top-1.5 w-8 h-8 rounded-full flex items-center justify-center border-2 shadow-sm transition-transform group-hover:scale-110 ${
                record.confidential 
                  ? 'bg-amber-500 text-white border-amber-600'
                  : 'bg-blue-600 text-white border-white dark:border-slate-900'
              }`}>
                {record.confidential ? <Lock className="w-3.5 h-3.5" /> : <Pill className="w-3.5 h-3.5" />}
              </div>

              {/* Record Card */}
              <div className="p-6 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all">
                
                {/* Header Row */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                  <div className="flex items-center space-x-2">
                    <span className="px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                      {record.category}
                    </span>
                    <span className="text-xs font-mono text-slate-400 flex items-center space-x-1">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      <span>{record.date}</span>
                    </span>
                  </div>

                  {/* Granular Permission Toggle Switch */}
                  <div className="flex items-center space-x-2">
                    <Tooltip content="Toggle whether this specific medicine record is visible to emergency doctors when an access token is generated.">
                      <button
                        onClick={() => handleToggleVisibility(record.id)}
                        className={`flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-medium transition-all ${
                          record.visibleInEmergency
                            ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                            : 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20'
                        }`}
                      >
                        {record.visibleInEmergency ? (
                          <>
                            <Eye className="w-3.5 h-3.5 text-emerald-500" />
                            <span>Emergency Visible</span>
                          </>
                        ) : (
                          <>
                            <EyeOff className="w-3.5 h-3.5 text-amber-500" />
                            <span>Hidden in ER</span>
                          </>
                        )}
                      </button>
                    </Tooltip>
                  </div>
                </div>

                {/* Title & Prescription */}
                <h4 className="text-lg font-bold text-slate-900 dark:text-white mb-2 flex items-center space-x-2">
                  <span>{record.title}</span>
                  {record.confidential && (
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-500/10 text-rose-500 border border-rose-500/20">
                      Confidential
                    </span>
                  )}
                </h4>

                {/* Medicine & Dosage Highlight Box */}
                <div className="p-3.5 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 mb-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div>
                    <span className="text-slate-400 block text-[10px] font-semibold uppercase">Prescribed Medicine</span>
                    <span className="font-bold text-blue-600 dark:text-blue-400 text-sm">{record.medicine}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] font-semibold uppercase">Dosage & Frequency</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">{record.dosage} — {record.frequency}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px] font-semibold uppercase">Duration</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">{record.duration}</span>
                  </div>
                </div>

                {/* Doctor & Facility */}
                <div className="flex flex-wrap items-center gap-y-2 gap-x-6 text-xs text-slate-600 dark:text-slate-300 mb-3">
                  <div className="flex items-center space-x-1.5">
                    <User className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                    <span>{record.prescribedBy}</span>
                  </div>
                  <div className="flex items-center space-x-1.5">
                    <Building className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                    <span>{record.facility}</span>
                  </div>
                  {record.icdCode && (
                    <div className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-[11px] font-mono text-slate-500">
                      ICD: {record.icdCode}
                    </div>
                  )}
                </div>

                {/* Physician Notes */}
                {record.notes && (
                  <p className="text-xs text-slate-500 dark:text-slate-400 bg-slate-100/50 dark:bg-slate-800/30 p-3 rounded-xl border border-slate-200/50 dark:border-slate-800/50 italic mb-3">
                    "{record.notes}"
                  </p>
                )}

                {/* Attachments */}
                {record.attachments && record.attachments.length > 0 && (
                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center space-x-2">
                    <Paperclip className="w-3.5 h-3.5 text-slate-400" />
                    <span className="text-xs text-slate-400 font-medium">Attachments:</span>
                    {record.attachments.map((att, i) => (
                      <button
                        key={i}
                        onClick={() => setPreviewAttachment(att)}
                        className="px-2.5 py-1 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-blue-600 dark:text-blue-400 text-xs font-semibold rounded-lg transition-colors flex items-center space-x-1"
                      >
                        <FileText className="w-3 h-3" />
                        <span>{att.name}</span>
                      </button>
                    ))}
                  </div>
                )}

              </div>

            </div>
          ))}
        </div>

      ) : (

        /* TABLE VIEW */
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-600 dark:text-slate-300">
            <thead className="bg-slate-50 dark:bg-slate-800/50 text-slate-500 uppercase tracking-wider font-semibold border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="p-4">Date</th>
                <th className="p-4">Condition & Medicine</th>
                <th className="p-4">Dosage / Frequency</th>
                <th className="p-4">Prescribed By</th>
                <th className="p-4">Category</th>
                <th className="p-4 text-right">Emergency Visibility</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredRecords.map(record => (
                <tr key={record.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors">
                  <td className="p-4 font-mono font-medium text-slate-900 dark:text-white whitespace-nowrap">
                    {record.date}
                  </td>
                  <td className="p-4">
                    <div className="font-bold text-slate-900 dark:text-white">{record.title}</div>
                    <div className="text-blue-600 dark:text-blue-400 font-semibold">{record.medicine}</div>
                  </td>
                  <td className="p-4">
                    <div>{record.dosage}</div>
                    <div className="text-slate-400 text-[11px]">{record.frequency}</div>
                  </td>
                  <td className="p-4">
                    <div className="font-medium text-slate-800 dark:text-slate-200">{record.prescribedBy}</div>
                    <div className="text-slate-400 text-[11px]">{record.facility}</div>
                  </td>
                  <td className="p-4">
                    <span className="px-2 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 text-[10px] font-bold">
                      {record.category}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <button
                      onClick={() => handleToggleVisibility(record.id)}
                      className={`px-3 py-1 rounded-full text-xs font-semibold transition-all inline-flex items-center space-x-1 ${
                        record.visibleInEmergency
                          ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20'
                          : 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20'
                      }`}
                    >
                      {record.visibleInEmergency ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                      <span>{record.visibleInEmergency ? 'Visible' : 'Hidden'}</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Attachment Preview Modal */}
      {previewAttachment && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-md">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-lg w-full shadow-2xl border border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2 text-slate-900 dark:text-white font-bold">
                <FileText className="w-5 h-5 text-blue-500" />
                <span>{previewAttachment.name}</span>
              </div>
              <button onClick={() => setPreviewAttachment(null)} className="p-1 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800">
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>
            
            <div className="p-8 bg-slate-50 dark:bg-slate-800 rounded-2xl text-center border border-slate-200 dark:border-slate-700">
              <Sparkles className="w-8 h-8 text-blue-500 mx-auto mb-2" />
              <h4 className="font-bold text-slate-900 dark:text-white mb-1">Encrypted Diagnostic Attachment</h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
                File size: {previewAttachment.size} • Verified SHA-256 Checksum
              </p>
              <button
                onClick={() => setPreviewAttachment(null)}
                className="px-4 py-2 bg-blue-600 text-white font-bold text-xs rounded-xl hover:bg-blue-700 transition-colors"
              >
                Close Preview
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
