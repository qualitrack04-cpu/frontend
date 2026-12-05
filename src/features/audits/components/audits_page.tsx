import { Calendar, X } from 'lucide-react';
import AuditCard from './audit_card';
import TablePagination from '../../../shared/components/table_pagination';
import AuditCalendar from './audit_calendar';
import { useAuditPlans } from '../hooks/use_audit_plans';
import { canManageAuditPlansFor } from '../../../shared/utils/role';
import { useRole } from '../../../shared/context/role_context';
import { formatDisplayDate } from '../../../shared/utils/date_utils';

export default function AuditsPage() {
  const {
    audits,
    allAudits,
    loading,
    error,
    tab,
    setTab,
    selectedDate,
    setSelectedDate,
    handleDelete,
    currentPage,
    setCurrentPage,
    totalResults,
    pageSize,
  } = useAuditPlans();
  const { role } = useRole();

  return (
    <div className="max-w-full m-0 text-left">
      <h1 className="text-[28px] font-bold text-[#0f2c52] !m-0 !mb-6">Audit Plan</h1>
      <p className="text-slate-500 mt-[-6px] mb-[16px] text-[13px]">Manage and track upcoming compliance audits.</p>

      {/* Kalender Bulanan Full-Width */}
      <AuditCalendar
        audits={allAudits}
        selectedDate={selectedDate}
        onSelectDate={setSelectedDate}
      />

      {/* Header & Filter List Audit di Bagian Bawah Kalender */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-[20px]">
        <div className="inline-flex bg-[#f1f5f9] rounded-[10px] p-[4px] gap-[4px]">
          <button
            className={`border-none px-[18px] py-[8px] rounded-[8px] text-[14px] font-semibold cursor-pointer ${tab === 'all' ? 'bg-white text-[#0f2c52] shadow-sm' : 'bg-transparent text-[#64748b]'}`}
            onClick={() => setTab('all')}
          >
            All Audits
          </button>
          <button
            className={`border-none px-[18px] py-[8px] rounded-[8px] text-[14px] font-semibold cursor-pointer ${tab === 'priority' ? 'bg-white text-[#0f2c52] shadow-sm' : 'bg-transparent text-[#64748b]'}`}
            onClick={() => setTab('priority')}
          >
            Priority
          </button>
          <button
            className={`border-none px-[18px] py-[8px] rounded-[8px] text-[14px] font-semibold cursor-pointer ${tab === 'overdue' ? 'bg-white text-[#0f2c52] shadow-sm' : 'bg-transparent text-[#64748b]'}`}
            onClick={() => setTab('overdue')}
          >
            Overdue
          </button>
        </div>

        {selectedDate && (
          <div className="inline-flex items-center gap-2 bg-[#eff6ff] border border-[#bfdbfe] text-[#1e40af] px-3.5 py-1.5 rounded-[10px] text-[13px] font-semibold">
            <Calendar size={14} />
            <span>Showing audits on {formatDisplayDate(selectedDate)}</span>
            <button
              type="button"
              onClick={() => setSelectedDate(null)}
              className="ml-1 bg-white/80 hover:bg-white border-none rounded-full w-5 h-5 flex items-center justify-center text-[#1e40af] cursor-pointer"
              title="Show all upcoming audits"
              aria-label="Clear date filter"
            >
              <X size={12} />
            </button>
          </div>
        )}
      </div>

      {loading && <p className="text-slate-500">Loading audit list...</p>}
      {error && <p className="text-red-600">{error}</p>}

      {!loading && !error && audits.length === 0 && (
        <p className="text-slate-500">
          {selectedDate
            ? `No audit plans scheduled on ${formatDisplayDate(selectedDate)}.`
            : `No audit plans yet.${canManageAuditPlansFor(role) ? ' Click "+ New Audit" to create one.' : ''}`}
        </p>
      )}

      <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,380px),1fr))] xl:grid-cols-2 gap-[20px] min-w-0 max-w-full">
        {audits.map((audit) => (
          <AuditCard key={audit.id} audit={audit} onDelete={handleDelete} />
        ))}
      </div>
      {!selectedDate && !loading && !error && totalResults > 0 && (
        <TablePagination
          currentPage={currentPage}
          totalResults={totalResults}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
        />
      )}
    </div>
  );
}