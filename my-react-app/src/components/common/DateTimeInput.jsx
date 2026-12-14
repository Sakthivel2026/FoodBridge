import { Clock, X } from 'lucide-react';

const HOURS_12 = ['12', '01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11'];
const MINUTES = Array.from({ length: 60 }, (_, i) => String(i).padStart(2, '0'));

function getTodayDateString() {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

function parseLocalDateTime(value) {
  if (!value || !value.includes('T')) {
    return { date: '', hour12: '', minute: '', period: '' };
  }
  const [datePart, timePart] = value.split('T');
  const [hStr, mStr] = (timePart || '').split(':');
  const h24 = Number(hStr);
  const m = Number(mStr);
  if (!datePart || Number.isNaN(h24) || Number.isNaN(m)) {
    return { date: '', hour12: '', minute: '', period: '' };
  }
  const period = h24 >= 12 ? 'PM' : 'AM';
  const hour12 = String(h24 % 12 === 0 ? 12 : h24 % 12).padStart(2, '0');
  const minute = String(m).padStart(2, '0');
  return { date: datePart, hour12, minute, period };
}

function toLocalDateTimeString(date, hour12, minute, period) {
  if (!date) return '';
  const hNum = Number(hour12 || '12');
  const mNum = Number(minute || '0');
  const safePeriod = period || 'AM';
  let h24 = hNum % 12;
  if (safePeriod === 'PM') h24 += 12;
  const pad = (n) => String(n).padStart(2, '0');
  return `${date}T${pad(h24)}:${pad(mNum)}`;
}

export default function DateTimeInput({
  label,
  name,
  value = '',
  onChange,
  required = false,
  error,
}) {
  const parsed = parseLocalDateTime(value);

  const emitValue = (nextValue) => {
    onChange?.({
      target: {
        name,
        value: nextValue,
        type: 'text',
      },
    });
  };

  const handleDateChange = (e) => {
    const nextDate = e.target.value;
    if (!nextDate) {
      emitValue('');
      return;
    }
    const now = new Date();
    const defaultPeriod = now.getHours() >= 12 ? 'PM' : 'AM';
    const defaultHour12 = String(now.getHours() % 12 || 12).padStart(2, '0');
    const defaultMin = String(now.getMinutes()).padStart(2, '0');

    emitValue(
      toLocalDateTimeString(
        nextDate,
        parsed.hour12 || defaultHour12,
        parsed.minute || defaultMin,
        parsed.period || defaultPeriod
      )
    );
  };

  const handleTimePartChange = (part, nextPartVal) => {
    const now = new Date();
    const fallbackPeriod = now.getHours() >= 12 ? 'PM' : 'AM';
    const fallbackHour = String(now.getHours() % 12 || 12).padStart(2, '0');
    const fallbackMin = String(now.getMinutes()).padStart(2, '0');

    const date = parsed.date || getTodayDateString();
    const hour12 = part === 'hour12' ? nextPartVal : parsed.hour12 || fallbackHour;
    const minute = part === 'minute' ? nextPartVal : parsed.minute || fallbackMin;
    const period = part === 'period' ? nextPartVal : parsed.period || fallbackPeriod;

    emitValue(toLocalDateTimeString(date, hour12, minute, period));
  };

  const formattedPreview = parsed.date
    ? `${Number(parsed.hour12)}:${parsed.minute} ${parsed.period}`
    : '';

  return (
    <div className="form-group">
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '8px',
        }}
      >
        <label className="form-label" htmlFor={`${name}-date`}>
          {label}
          {required && <span className="form-required">*</span>}
        </label>
        {formattedPreview && (
          <span className="dt12-preview">
            <Clock size={12} /> {formattedPreview}
          </span>
        )}
      </div>

      <div className={`dt12-container ${error ? 'has-error' : ''}`}>
        <input
          id={`${name}-date`}
          type="date"
          className="form-control dt12-date"
          value={parsed.date}
          onChange={handleDateChange}
          aria-label={`${label} date`}
        />

        <div className="dt12-time-row">
          <select
            className="form-control dt12-select"
            value={parsed.hour12}
            onChange={(e) => handleTimePartChange('hour12', e.target.value)}
            aria-label={`${label} hour`}
          >
            <option value="" disabled>
              Hr
            </option>
            {HOURS_12.map((h) => (
              <option key={h} value={h}>
                {h}
              </option>
            ))}
          </select>

          <span className="dt12-colon">:</span>

          <select
            className="form-control dt12-select"
            value={parsed.minute}
            onChange={(e) => handleTimePartChange('minute', e.target.value)}
            aria-label={`${label} minute`}
          >
            <option value="" disabled>
              Min
            </option>
            {MINUTES.map((m) => (
              <option key={m} value={m}>
                {m}
              </option>
            ))}
          </select>

          <select
            className="form-control dt12-select dt12-period"
            value={parsed.period}
            onChange={(e) => handleTimePartChange('period', e.target.value)}
            aria-label={`${label} AM or PM`}
          >
            <option value="" disabled>
              AM/PM
            </option>
            <option value="AM">AM</option>
            <option value="PM">PM</option>
          </select>

          {!required && value && (
            <button
              type="button"
              className="dt12-clear-btn"
              onClick={() => emitValue('')}
              title={`Clear ${label}`}
              aria-label={`Clear ${label}`}
            >
              <X size={14} />
            </button>
          )}
        </div>
      </div>

      {error && <span className="form-error">{error}</span>}
    </div>
  );
}
