import { formatDateKey } from '../lib/format';
import { tidySpan } from '../lib/dateSpan';
import type { DateSpan } from '../lib/dateSpan';

type DateFieldProps = {
  label: string;
  value: string;
  min: string;
  max: string;
  onChange: (value: string) => void;
  onBlur: () => void;
};

/**
 * Our own label over a see-through native date input. The picker button is
 * stretched over the whole field so that a tap anywhere opens the calendar.
 */
const DateField = ({
  label,
  value,
  min,
  max,
  onChange,
  onBlur,
}: DateFieldProps) => (
  <label
    className={`relative flex h-9 min-w-0 flex-1 items-center justify-center gap-1.5 rounded-xl border-2 bg-(--surface) px-1.5 text-xs font-bold whitespace-nowrap outline-offset-2 outline-(--ink) has-focus-visible:outline-2 wide:text-[13px] ${value ? 'border-transparent' : 'border-(--ink)'}`}
  >
    <span className="font-semibold text-(--muted)">{label}</span>
    {value ? formatDateKey(value) : 'Pick a date'}
    <input
      type="date"
      min={min}
      max={max}
      value={value}
      onChange={(event) => onChange(event.target.value)}
      onBlur={onBlur}
      className="absolute inset-0 size-full cursor-pointer text-base opacity-0 [&::-webkit-calendar-picker-indicator]:absolute [&::-webkit-calendar-picker-indicator]:inset-0 [&::-webkit-calendar-picker-indicator]:size-full [&::-webkit-calendar-picker-indicator]:cursor-pointer"
    />
  </label>
);

type DateSpanPickerProps = {
  span: DateSpan;
  min: string;
  max: string;
  onChange: (span: DateSpan) => void;
  onClose: () => void;
};

export const DateSpanPicker = ({
  span: { from, to },
  min,
  max,
  onChange,
  onClose,
}: DateSpanPickerProps) => {
  const tidy = () => {
    const tidied = tidySpan({ from, to }, min, max);
    if (tidied.from !== from || tidied.to !== to) onChange(tidied);
  };
  return (
    <div role="group" aria-label="Compare two dates" className="flex gap-1.5">
      <DateField
        label="From"
        value={from}
        min={min}
        max={max}
        onChange={(value) => onChange({ from: value, to })}
        onBlur={tidy}
      />
      <DateField
        label="To"
        value={to ?? ''}
        min={min}
        max={max}
        onChange={(value) => onChange({ from, to: value || null })}
        onBlur={tidy}
      />
      <button
        type="button"
        aria-label="Close and go back to preset ranges"
        onClick={onClose}
        className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-xl bg-(--rule) outline-offset-2 outline-(--ink) focus-visible:outline-2"
      >
        <svg
          viewBox="0 0 12 12"
          className="size-3"
          stroke="currentColor"
          strokeWidth="2.4"
          strokeLinecap="round"
          aria-hidden="true"
        >
          <path d="m2 2 8 8M10 2l-8 8" />
        </svg>
      </button>
    </div>
  );
};
