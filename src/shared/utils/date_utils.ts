/**
 * Centralized reusable date parsing and human-readable formatting utilities.
 * Handles UTC-to-local / configured timezone conversion accurately for timestamps from the backend.
 */

const MONTHS_FULL = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const MONTHS_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

const WEEKDAYS_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

const CONFIG_FORMAT_KEY = 'qualitrack_date_format';
const CONFIG_TZ_OFFSET_KEY = 'qualitrack_utc_offset';
const DEFAULT_DISPLAY_FORMAT = 'dd MMM yyyy';

export function setSystemDateConfig(config: {
  dateFormat?: string | null;
  utcOffsets?: number | null;
  persistFormat?: boolean;
}) {
  try {
    if (config.persistFormat && config.dateFormat) {
      localStorage.setItem(CONFIG_FORMAT_KEY, config.dateFormat.trim());
    }
    if (typeof config.utcOffsets === 'number' && !Number.isNaN(config.utcOffsets)) {
      localStorage.setItem(CONFIG_TZ_OFFSET_KEY, String(config.utcOffsets));
    }
  } catch {
    // Abaikan jika localStorage tidak tersedia
  }
}

function getConfiguredFormat(): string {
  try {
    return localStorage.getItem(CONFIG_FORMAT_KEY) || DEFAULT_DISPLAY_FORMAT;
  } catch {
    return DEFAULT_DISPLAY_FORMAT;
  }
}

function getConfiguredOffsetHours(): number | null {
  try {
    const raw = localStorage.getItem(CONFIG_TZ_OFFSET_KEY);
    if (raw === null) return null;
    const parsed = Number(raw);
    return Number.isNaN(parsed) ? null : parsed;
  } catch {
    return null;
  }
}

/**
 * Parses backend ISO/UTC date strings safely.
 * - Pure date string "YYYY-MM-DD" is treated as a local calendar date (no day shift).
 * - Timestamp strings without explicit timezone indicator are treated as UTC ('Z').
 */
export function parseUtcDate(dateStr?: string | null): Date | null {
  if (!dateStr || typeof dateStr !== 'string') return null;
  const trimmed = dateStr.trim();
  if (!trimmed) return null;

  const dateOnlyMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(trimmed);
  if (dateOnlyMatch) {
    const y = Number(dateOnlyMatch[1]);
    const m = Number(dateOnlyMatch[2]) - 1;
    const d = Number(dateOnlyMatch[3]);
    const localDate = new Date(y, m, d);
    return Number.isNaN(localDate.getTime()) ? null : localDate;
  }

  const hasTime = trimmed.includes('T') || (trimmed.includes(' ') && trimmed.includes(':'));
  const hasTimezone = trimmed.endsWith('Z') || /[+-]\d{2}(:?\d{2})?$/.test(trimmed);

  const normalized = hasTime && !hasTimezone ? `${trimmed.replace(' ', 'T')}Z` : trimmed;
  const d = new Date(normalized);
  return Number.isNaN(d.getTime()) ? null : d;
}

function resolveDateInput(input?: string | Date | null): { date: Date; isCalendarOnly: boolean } | null {
  if (!input) return null;
  if (input instanceof Date) {
    return Number.isNaN(input.getTime()) ? null : { date: input, isCalendarOnly: true };
  }
  const trimmed = input.trim();
  if (!trimmed) return null;
  const isCalendarOnly = /^\d{4}-\d{2}-\d{2}$/.test(trimmed);
  const parsed = parseUtcDate(trimmed);
  return parsed ? { date: parsed, isCalendarOnly } : null;
}

/**
 * Menggeser timestamp ke offset zona sistem bila dikonfigurasi admin (WIB/WITA/WIT),
 * mengembalikan objek dengan komponen jam dinding yang siap diformat.
 */
function getWallClockParts(date: Date, applyTimezoneShift: boolean) {
  const offsetHours = applyTimezoneShift ? getConfiguredOffsetHours() : null;
  if (offsetHours !== null) {
    const shifted = new Date(date.getTime() + offsetHours * 3600_000);
    return {
      year: shifted.getUTCFullYear(),
      month: shifted.getUTCMonth(),
      day: shifted.getUTCDate(),
      hours: shifted.getUTCHours(),
      minutes: shifted.getUTCMinutes(),
      weekday: shifted.getUTCDay(),
    };
  }
  return {
    year: date.getFullYear(),
    month: date.getMonth(),
    day: date.getDate(),
    hours: date.getHours(),
    minutes: date.getMinutes(),
    weekday: date.getDay(),
  };
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function applyDatePattern(pattern: string, parts: ReturnType<typeof getWallClockParts>): string {
  const day = parts.day;
  const monthIdx = parts.month;
  const year = parts.year;

  switch (pattern) {
    case 'dd MMMM yyyy':
      return `${day} ${MONTHS_FULL[monthIdx]} ${year}`;
    case 'dd/MM/yyyy':
      return `${pad2(day)}/${pad2(monthIdx + 1)}/${year}`;
    case 'yyyy-MM-dd':
      return `${year}-${pad2(monthIdx + 1)}-${pad2(day)}`;
    case 'dd-MM-yyyy':
      return `${pad2(day)}-${pad2(monthIdx + 1)}-${year}`;
    case 'dd MMM yyyy':
    default:
      return `${day} ${MONTHS_SHORT[monthIdx]} ${year}`;
  }
}

/**
 * Formats any date/ISO string into consistent human-readable format (default: "27 Aug 2026").
 */
export function formatDisplayDate(input?: string | Date | null, fallback = '-'): string {
  const resolved = resolveDateInput(input);
  if (!resolved) return fallback;

  const parts = getWallClockParts(resolved.date, !resolved.isCalendarOnly);
  return applyDatePattern(getConfiguredFormat(), parts);
}

/**
 * Formats a timestamp into consistent human-readable date + 24h time (e.g. "27 Aug 2026, 14:30").
 */
export function formatDisplayDateTime(input?: string | Date | null, fallback = '-'): string {
  const resolved = resolveDateInput(input);
  if (!resolved) return fallback;

  const parts = getWallClockParts(resolved.date, !resolved.isCalendarOnly);
  const datePart = applyDatePattern(getConfiguredFormat(), parts);
  return `${datePart}, ${pad2(parts.hours)}:${pad2(parts.minutes)}`;
}

/**
 * Formats an updated/activity timestamp:
 * - "Today, HH:mm" if it falls on today's local/configured date
 * - Human-readable date (default: "27 Aug 2026") otherwise
 */
export function formatUpdatedDate(dateStr?: string | null): string {
  if (!dateStr) return '-';
  try {
    const resolved = resolveDateInput(dateStr);
    if (!resolved) return dateStr;

    const parts = getWallClockParts(resolved.date, !resolved.isCalendarOnly);
    const nowParts = getWallClockParts(new Date(), true);

    const isToday =
      parts.day === nowParts.day &&
      parts.month === nowParts.month &&
      parts.year === nowParts.year;

    if (isToday) {
      return `Today, ${pad2(parts.hours)}:${pad2(parts.minutes)}`;
    }

    return applyDatePattern(getConfiguredFormat(), parts);
  } catch {
    return dateStr;
  }
}

/**
 * Formats relative timestamps for activity feeds ("Just now", "5m ago", "2h ago", "Yesterday", "3d ago", or "27 Aug 2026").
 */
export function formatRelativeDate(dateStr?: string | null): string {
  if (!dateStr) return '';
  const d = parseUtcDate(dateStr);
  if (!d) return '';

  const diffMs = Date.now() - d.getTime();
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHours = Math.floor(diffMin / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffSec < 60) return 'Just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  if (diffHours < 24) return `${diffHours}h ago`;
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays}d ago`;

  return formatDisplayDate(d, '');
}

/**
 * Returns structured date parts for calendar badge cards (e.g. { day: "27", month: "AUG", year: "2026" }).
 */
export function formatDateParts(dateStr?: string | Date | null): {
  day: string;
  month: string;
  year: string;
  weekday: string;
} | null {
  const resolved = resolveDateInput(dateStr);
  if (!resolved) return null;
  const parts = getWallClockParts(resolved.date, !resolved.isCalendarOnly);
  return {
    day: pad2(parts.day),
    month: MONTHS_SHORT[parts.month].toUpperCase(),
    year: String(parts.year),
    weekday: WEEKDAYS_SHORT[parts.weekday],
  };
}

export function formatMonthYear(year: number, monthIndex0: number): string {
  return `${MONTHS_FULL[monthIndex0]} ${year}`;
}

export function toLocalIsoDate(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

