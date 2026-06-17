import { useState } from "react";

const DAYS = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"];
const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December"
];

function getDaysInMonth(year: number, month: number) {
  return new Date(year, month + 1, 0).getDate();
}

function getFirstDayOfMonth(year: number, month: number) {
  // Monday-based: 0=Mo, 6=Su
  const day = new Date(year, month, 1).getDay();
  return (day + 6) % 7;
}

function isSameDay(a: Date | null, b: Date | null) {
  return Boolean(a && b && a?.getFullYear() === b?.getFullYear() &&
    a?.getMonth() === b?.getMonth() && a?.getDate() === b?.getDate());
}

function isBetween(date: Date, start: Date | null, end: Date | null) {
  if (!start || !end) return false;
  const [s, e] = start < end ? [start, end] : [end, start];
  return date > s && date < e;
}

export interface DateRangePickerProps {
  onApply?: (start: Date | null, end: Date | null) => void;
  onClear?: () => void;
  initialStart?: string;
  initialEnd?: string;
}

export default function DateRangePicker({ onApply, onClear, initialStart, initialEnd }: DateRangePickerProps) {
  const parseDate = (dateStr?: string) => {
    if (!dateStr) return null;
    const parts = dateStr.split('-');
    if (parts.length === 3) {
      const year = parseInt(parts[0], 10);
      const month = parseInt(parts[1], 10) - 1;
      const day = parseInt(parts[2], 10);
      const d = new Date(year, month, day);
      return isNaN(d.getTime()) ? null : d;
    }
    const d = new Date(dateStr);
    return isNaN(d.getTime()) ? null : d;
  };

  const today = new Date();
  const initStart = parseDate(initialStart);
  const initEnd = parseDate(initialEnd);

  const [startDate, setStartDate] = useState<Date | null>(initStart);
  const [endDate, setEndDate] = useState<Date | null>(initEnd);
  
  // Set view to initial start date if exists, otherwise today
  const [viewYear, setViewYear] = useState((initStart || today).getFullYear());
  const [viewMonth, setViewMonth] = useState((initStart || today).getMonth());
  const [hoverDate, setHoverDate] = useState<Date | null>(null);

  const daysInMonth = getDaysInMonth(viewYear, viewMonth);
  const firstDay = getFirstDayOfMonth(viewYear, viewMonth);

  // prev month trailing days
  const prevMonthDays = getDaysInMonth(viewYear, viewMonth - 1);

  const handlePrevMonth = () => {
    if (viewMonth === 0) { setViewMonth(11); setViewYear(y => y - 1); }
    else setViewMonth(m => m - 1);
  };
  const handleNextMonth = () => {
    if (viewMonth === 11) { setViewMonth(0); setViewYear(y => y + 1); }
    else setViewMonth(m => m + 1);
  };
  const handlePrevYear = () => setViewYear(y => y - 1);
  const handleNextYear = () => setViewYear(y => y + 1);

  const handleDayClick = (date: Date) => {
    if (!startDate || (startDate && endDate)) {
      setStartDate(date);
      setEndDate(null);
    } else {
      if (date < startDate) {
        setEndDate(startDate);
        setStartDate(date);
      } else {
        setEndDate(date);
      }
    }
  };

  const handleClear = () => {
    setStartDate(null);
    setEndDate(null);
    setHoverDate(null);
  };

  // Build calendar cells
  const cells = [];
  // Leading days from prev month
  for (let i = 0; i < firstDay; i++) {
    cells.push({ day: prevMonthDays - firstDay + 1 + i, currentMonth: false, date: new Date(viewYear, viewMonth - 1, prevMonthDays - firstDay + 1 + i) });
  }
  // Current month
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push({ day: d, currentMonth: true, date: new Date(viewYear, viewMonth, d) });
  }
  // Trailing days
  const remaining = 42 - cells.length;
  for (let d = 1; d <= remaining; d++) {
    cells.push({ day: d, currentMonth: false, date: new Date(viewYear, viewMonth + 1, d) });
  }

  const effectiveEnd = endDate || hoverDate;

  return (
    <div style={{ fontFamily: "'poppins', serif" }}>
      <div style={{
        background: "#fff", borderRadius: "20px", padding: "28px 28px 24px",
        width: "360px", boxShadow: "0 8px 40px rgba(0,0,0,0.12)"
      }}>
        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "20px" }}>
          <button onClick={handlePrevYear} style={navBtn}>«</button>
          <button onClick={handlePrevMonth} style={navBtn}>‹</button>
          <span style={{ fontWeight: "600", fontSize: "17px", color: "#2c2c2c", letterSpacing: "0.3px" }}>
            {MONTHS[viewMonth]} {viewYear}
          </span>
          <button onClick={handleNextMonth} style={navBtn}>›</button>
          <button onClick={handleNextYear} style={navBtn}>»</button>
        </div>

        {/* Weekday headers */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", marginBottom: "6px" }}>
          {DAYS.map(d => (
            <div key={d} style={{ textAlign: "center", fontSize: "13px", color: "#aaa", fontWeight: "500", padding: "4px 0" }}>{d}</div>
          ))}
        </div>

        {/* Days grid */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: "0" }}>
          {cells.map((cell, idx) => {
            const isStart = isSameDay(cell.date, startDate);
            const isEnd = isSameDay(cell.date, endDate);
            const inRange = isBetween(cell.date, startDate, effectiveEnd);
            const isRangeStart = isStart && (endDate || hoverDate);
            const isRangeEnd = isEnd || (isSameDay(cell.date, hoverDate) && startDate && !endDate);

            let bg = "transparent";
            let color = cell.currentMonth ? "#2c2c2c" : "#ccc";
            let borderRadius = "50%";
            let fontWeight = "400";

            if (isStart || isEnd) {
              bg = "#b8924a";
              color = "#fff";
              fontWeight = "600";
            } else if (inRange) {
              bg = "#f0e6d3";
              color = "#b8924a";
              borderRadius = "0";
              fontWeight = "500";
            }

            // Extend range highlight
            let cellBg = "transparent";
            if (inRange) cellBg = "#f0e6d3";
            if (isRangeStart) {
              cellBg = "linear-gradient(to right, transparent 50%, #f0e6d3 50%)";
            }
            if (isRangeEnd && startDate) {
              cellBg = "linear-gradient(to left, transparent 50%, #f0e6d3 50%)";
            }
            if (isStart && isEnd) cellBg = "transparent";

            return (
              <div
                key={idx}
                style={{ position: "relative", display: "flex", alignItems: "center", justifyContent: "center" }}
              >
                {/* Range background strip */}
                <div style={{
                  position: "absolute", inset: 0,
                  background: cellBg,
                  zIndex: 0
                }} />
                <div
                  onClick={() => handleDayClick(cell.date)}
                  onMouseEnter={() => !endDate && startDate && setHoverDate(cell.date)}
                  onMouseLeave={() => setHoverDate(null)}
                  style={{
                    position: "relative", zIndex: 1,
                    width: "38px", height: "38px",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    borderRadius: borderRadius,
                    background: (isStart || isEnd) ? bg : "transparent",
                    color, fontWeight,
                    fontSize: "14px",
                    cursor: "pointer",
                    transition: "all 0.15s",
                    userSelect: "none",
                  }}
                  onMouseOver={e => {
                    if (!isStart && !isEnd) e.currentTarget.style.background = "#f5ece0";
                    e.currentTarget.style.borderRadius = "50%";
                  }}
                  onMouseOut={e => {
                    if (!isStart && !isEnd) e.currentTarget.style.background = "transparent";
                    e.currentTarget.style.borderRadius = borderRadius;
                  }}
                >
                  {cell.day}
                </div>
              </div>
            );
          })}
        </div>

        {/* Footer buttons */}
        <div style={{ display: "flex", gap: "12px", marginTop: "20px" }}>
          <button onClick={() => { handleClear(); if (onClear) onClear(); }} style={{
            flex: 1, padding: "13px", borderRadius: "50px",
            border: "1.5px solid #ddd", background: "#fff",
            fontSize: "14px", fontWeight: "600", color: "#333",
            cursor: "pointer", letterSpacing: "0.3px"
          }}>
            Clear all
          </button>
          <button onClick={() => { if (onApply) onApply(startDate, endDate); }} style={{
            flex: 1, padding: "13px", borderRadius: "50px",
            border: "none", background: "#b8924a",
            fontSize: "14px", fontWeight: "600", color: "#fff",
            cursor: "pointer", letterSpacing: "0.3px"
          }}>
            Apply
          </button>
        </div>
      </div>
    </div>
  );
}

const navBtn = {
  background: "#f5f5f5", border: "1.5px solid #eee",
  borderRadius: "8px", width: "32px", height: "32px",
  display: "flex", alignItems: "center", justifyContent: "center",
  cursor: "pointer", fontSize: "15px", color: "#555",
  fontWeight: "bold", lineHeight: 1
};