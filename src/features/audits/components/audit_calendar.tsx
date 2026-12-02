import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { AuditPlan } from '../api/audit_plan_api';
import { useDepartmentColors } from '../../../shared/hooks/use_department_colors';
import { useDepartments } from '../../departments/hooks/use_departments';
import { parseUtcDate, toLocalIsoDate } from '../../../shared/utils/date_utils';

interface AuditCalendarProps {
  audits: AuditPlan[];
  selectedDate: string | null;
  onSelectDate: (isoDate: string | null) => void;
}

interface CalendarScheduleItem {
  scheduleId: string;
  planId: string;
  title: string;
  department: string;
  isFinished: boolean;
}

const WEEKDAYS = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
const MONTHS = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

export default function AuditCalendar({ audits, selectedDate, onSelectDate }: AuditCalendarProps) {
  const now = new Date();
  const todayIso = toLocalIsoDate(now);

  const [viewYear, setViewYear] = useState(now.getFullYear());
  const [viewMonth, setViewMonth] = useState(now.getMonth());

  const colorFor = useDepartmentColors();
  const { departments: masterDepartments } = useDepartments();

  // Petakan setiap jadwal pada audit plan ke tanggal lokal YYYY-MM-DD
  const schedulesByDate = useMemo(() => {
    const map = new Map<string, CalendarScheduleItem[]>();
    for (const plan of audits) {
      for (const s of plan.schedules ?? []) {
        if (!s.scheduledDate) continue;
        const parsed = parseUtcDate(s.scheduledDate) ?? new Date(s.scheduledDate);
        if (Number.isNaN(parsed.getTime())) continue;
        const iso = toLocalIsoDate(parsed);
        const list = map.get(iso) ?? [];
        list.push({
          scheduleId: s.id,
          planId: plan.id,
          title: plan.title,
          department: s.department,
          isFinished: !!s.isFinished,
        });
        map.set(iso, list);
      }
    }
    return map;
  }, [audits]);

  // Bangun cell grid kalender (Senin -> Minggu) untuk bulan yang sedang dilihat
  const calendarCells = useMemo(() => {
    const firstOfMonth = new Date(viewYear, viewMonth, 1);
    const startOffset = (firstOfMonth.getDay() + 6) % 7; // Monday = 0 ... Sunday = 6
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const daysInPrevMonth = new Date(viewYear, viewMonth, 0).getDate();

    const cells: {
      date: Date;
      iso: string;
      day: number;
      isCurrentMonth: boolean;
    }[] = [];

    for (let i = startOffset - 1; i >= 0; i--) {
      const d = new Date(viewYear, viewMonth - 1, daysInPrevMonth - i);
      cells.push({ date: d, iso: toLocalIsoDate(d), day: d.getDate(), isCurrentMonth: false });
    }

    for (let dNum = 1; dNum <= daysInMonth; dNum++) {
      const d = new Date(viewYear, viewMonth, dNum);
      cells.push({ date: d, iso: toLocalIsoDate(d), day: dNum, isCurrentMonth: true });
    }

    const trailing = (7 - (cells.length % 7)) % 7;
    for (let dNum = 1; dNum <= trailing; dNum++) {
      const d = new Date(viewYear, viewMonth + 1, dNum);
      cells.push({ date: d, iso: toLocalIsoDate(d), day: dNum, isCurrentMonth: false });
    }

    return cells;
  }, [viewYear, viewMonth]);

  // Legend departemen dinamis mengikuti master departemen aktif dari BE + departemen yang terjadwal di bulan ini
  const legendDepartments = useMemo(() => {
    const seen = new Set<string>();
    const names: string[] = [];

    const addName = (raw?: string) => {
      const trimmed = (raw || '').trim();
      if (!trimmed) return;
      const key = trimmed.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        names.push(trimmed);
      }
    };

    for (const dept of masterDepartments) {
      if (dept.isActive !== false) {
        addName(dept.name);
      }
    }

    // Sertakan departemen dari jadwal pada bulan yang sedang tampil jika belum tercakup
    const monthPrefix = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-`;
    for (const [iso, items] of schedulesByDate.entries()) {
      if (iso.startsWith(monthPrefix)) {
        for (const item of items) {
          addName(item.department);
        }
      }
    }

    return names;
  }, [masterDepartments, schedulesByDate, viewYear, viewMonth]);

  const shiftMonth = (delta: number) => {
    const next = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  };

  const handleGoToday = () => {
    setViewYear(now.getFullYear());
    setViewMonth(now.getMonth());
    onSelectDate(selectedDate === todayIso ? null : todayIso);
  };

  const handleCellClick = (cell: { iso: string; date: Date; isCurrentMonth: boolean }) => {
    if (!cell.isCurrentMonth) {
      setViewYear(cell.date.getFullYear());
      setViewMonth(cell.date.getMonth());
    }
    onSelectDate(selectedDate === cell.iso ? null : cell.iso);
  };

  return (
    <section className="w-full bg-white border border-[#e2e8f0] rounded-[14px] p-3.5 sm:p-4 mb-5 shadow-[0_2px_10px_rgba(15,44,82,0.03)]">
      {/* Calendar Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex items-baseline gap-2">
          <h2 className="text-[19px] sm:text-[22px] font-extrabold text-[#0f2c52] m-0 leading-tight">
            {MONTHS[viewMonth]}
          </h2>
          <span className="text-[15px] sm:text-[16px] font-medium text-[#64748b]">
            {viewYear}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={handleGoToday}
            className="px-2.5 py-1 rounded-[7px] border border-[#e2e8f0] bg-white hover:bg-[#f8fafc] text-[#0f2c52] text-[12px] font-semibold cursor-pointer transition-colors"
          >
            Today
          </button>
          <button
            type="button"
            onClick={() => shiftMonth(-1)}
            aria-label="Previous month"
            className="w-7 h-7 rounded-[7px] border border-[#e2e8f0] bg-white hover:bg-[#f8fafc] text-[#0f2c52] flex items-center justify-center cursor-pointer transition-colors"
          >
            <ChevronLeft size={15} />
          </button>
          <button
            type="button"
            onClick={() => shiftMonth(1)}
            aria-label="Next month"
            className="w-7 h-7 rounded-[7px] border border-[#e2e8f0] bg-white hover:bg-[#f8fafc] text-[#0f2c52] flex items-center justify-center cursor-pointer transition-colors"
          >
            <ChevronRight size={15} />
          </button>
        </div>
      </div>

      {/* Weekday Column Headers */}
      <div className="grid grid-cols-7 gap-1 sm:gap-1.5 mb-1">
        {WEEKDAYS.map((day) => (
          <div
            key={day}
            className="text-center text-[10px] font-bold tracking-[0.6px] text-[#94a3b8] uppercase py-0.5"
          >
            {day}
          </div>
        ))}
      </div>

      {/* Calendar Date Grid (Compact) */}
      <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
        {calendarCells.map((cell) => {
          const daySchedules = schedulesByDate.get(cell.iso) ?? [];
          const isToday = cell.iso === todayIso;
          const isSelected = cell.iso === selectedDate;
          const hasSchedules = daySchedules.length > 0;

          // Ambil warna titik per jadwal (maks 4 dot agar tetap ringkas)
          const dots = daySchedules.slice(0, 4);
          const extraDotsCount = daySchedules.length - dots.length;
          const tooltipText = hasSchedules
            ? daySchedules.map((s) => `${s.department}: ${s.title}`).join('\n')
            : undefined;

          return (
            <button
              key={cell.iso}
              type="button"
              onClick={() => handleCellClick(cell)}
              aria-pressed={isSelected}
              title={tooltipText}
              className={`group relative flex flex-col items-center justify-center h-[38px] sm:h-[42px] px-1 rounded-[8px] transition-all cursor-pointer ${
                isSelected
                  ? 'bg-[#0f2c52] text-white border border-[#0f2c52] shadow-xs'
                  : isToday
                  ? 'bg-[#f8fafc] text-[#0f2c52] border-[1.5px] border-[#0f2c52] hover:bg-[#eff6ff]'
                  : cell.isCurrentMonth
                  ? hasSchedules
                    ? 'bg-white text-[#0f2c52] border border-[#e2e8f0] hover:border-[#94a3b8] hover:bg-[#f8fafc]'
                    : 'bg-white text-[#1e293b] border border-transparent hover:border-[#e2e8f0] hover:bg-[#f8fafc]'
                  : 'bg-transparent text-[#cbd5e1] border border-transparent hover:bg-[#f8fafc]'
              }`}
            >
              <span
                className={`text-[12.5px] sm:text-[13px] leading-none ${
                  isSelected
                    ? 'font-bold text-white'
                    : isToday
                    ? 'font-extrabold text-[#0f2c52]'
                    : cell.isCurrentMonth
                    ? 'font-semibold'
                    : 'font-medium text-[#cbd5e1]'
                }`}
              >
                {cell.day}
              </span>

              {/* Dot indicators (matching Sprint 2 design) */}
              <div className="flex items-center justify-center gap-1 mt-1 min-h-[6px]">
                {dots.map((item) => {
                  const deptColor = colorFor(item.department);
                  return (
                    <span
                      key={item.scheduleId}
                      className={`w-[5px] h-[5px] sm:w-[6px] sm:h-[6px] rounded-full shrink-0 ${
                        isSelected ? 'ring-1 ring-white/80' : ''
                      } ${item.isFinished ? 'opacity-55' : ''}`}
                      style={{ backgroundColor: deptColor }}
                    />
                  );
                })}
                {extraDotsCount > 0 && (
                  <span
                    className={`text-[9px] font-bold leading-none ${
                      isSelected ? 'text-white' : 'text-[#64748b]'
                    }`}
                  >
                    +{extraDotsCount}
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Department Color Legend (Dynamic from Backend) */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-3 mt-3 border-t border-[#f1f5f9]">
        <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1">
          {legendDepartments.map((deptName) => (
            <span
              key={deptName}
              className="inline-flex items-center gap-1.5 text-[10.5px] font-semibold text-[#64748b] uppercase tracking-[0.5px]"
            >
              <span
                className="w-[6px] h-[6px] rounded-full shrink-0"
                style={{ backgroundColor: colorFor(deptName) }}
              />
              {deptName}
            </span>
          ))}
        </div>

        <span className="text-[11px] text-[#94a3b8]">
          Click any date to inspect scheduled audits
        </span>
      </div>
    </section>
  );
}
