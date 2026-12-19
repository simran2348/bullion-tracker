import { useState } from 'react';
import type { ReactNode } from 'react';
import { formatGrams, formatRupees } from '../lib/format';
import { formatGstPercent } from '../../shared/bullion';
import { getQuote } from '../lib/quote';
import type { UnitId } from '../lib/quote';
import { Segmented } from './Segmented';

const UNITS: readonly { id: UnitId; label: string }[] = [
  { id: 'g', label: 'g' },
  { id: 'tola', label: 'tola' },
  { id: 'kg', label: 'kg' },
  { id: '₹', label: '₹' },
];
const START_AMOUNTS: Record<UnitId, string> = {
  g: '10',
  tola: '1',
  kg: '1',
  '₹': '50000',
};
/** One-tap amounts, so the calculator works without a keyboard. */
const QUICK_AMOUNTS: Record<UnitId, { value: string; label: string }[]> = {
  g: ['1', '5', '10', '50', '100'].map((value) => ({ value, label: value })),
  tola: ['1', '2', '5', '10', '20'].map((value) => ({ value, label: value })),
  kg: ['0.25', '0.5', '1', '2', '5'].map((value) => ({ value, label: value })),
  '₹': [
    { value: '10000', label: '10K' },
    { value: '25000', label: '25K' },
    { value: '50000', label: '50K' },
    { value: '100000', label: '1L' },
    { value: '500000', label: '5L' },
  ],
};
const MAX_MAKING = 30;

const parseAmount = (text: string) => {
  const value = Number(text.replaceAll(',', ''));
  return Number.isFinite(value) && value > 0 ? value : 0;
};

/** One reply in the cost thread, hung off the thread line like a comment. */
const Reply = ({ children }: { children: ReactNode }) => (
  <li className="relative flex min-h-8 max-h-16 flex-1 items-center justify-between gap-2 pl-6 before:absolute before:top-0 before:left-2 before:h-1/2 before:w-3 before:rounded-bl-xl before:border-b-2 before:border-l-2 before:border-(--rule) not-last:after:absolute not-last:after:top-0 not-last:after:left-2 not-last:after:h-full not-last:after:border-l-2 not-last:after:border-(--rule)">
    {children}
  </li>
);

const StepButton = ({
  label,
  disabled,
  onClick,
  children,
}: {
  label: string;
  disabled: boolean;
  onClick: () => void;
  children: ReactNode;
}) => (
  <button
    type="button"
    aria-label={label}
    disabled={disabled}
    onClick={onClick}
    className="size-7 cursor-pointer rounded-lg bg-(--rule) text-base leading-none font-bold outline-(--ink) focus-visible:outline-2 disabled:cursor-default disabled:opacity-40"
  >
    {children}
  </button>
);

type CalculatorProps = {
  /** What is being priced, such as "22K gold". */
  item: string;
  pricePerGram: number;
  /** The GST rate the subreddit's moderators set. */
  gstPercent: number;
};

export const Calculator = ({
  item,
  pricePerGram,
  gstPercent,
}: CalculatorProps) => {
  const [unit, setUnit] = useState<UnitId>('g');
  const [amounts, setAmounts] = useState(START_AMOUNTS);
  const [makingPercent, setMakingPercent] = useState(10);
  const [withGst, setWithGst] = useState(true);

  const isBudget = unit === '₹';
  const quote = getQuote({
    amount: parseAmount(amounts[unit]),
    unit,
    pricePerGram,
    makingPercent,
    gstPercent,
    withGst,
  });

  return (
    <section
      aria-label="Price calculator"
      className="flex min-h-0 flex-1 flex-col gap-1.5 rounded-2xl bg-(--surface) p-3 text-[13px] font-semibold wide:gap-3 wide:text-[15px]"
    >
      <div className="flex items-center gap-2">
        <input
          type="text"
          inputMode="decimal"
          maxLength={9}
          aria-label={isBudget ? 'Budget in rupees' : `Weight in ${unit}`}
          value={amounts[unit]}
          onChange={(event) =>
            setAmounts({ ...amounts, [unit]: event.target.value })
          }
          onFocus={(event) => event.target.select()}
          className="h-9 w-0 min-w-0 flex-1 rounded-xl border-2 border-(--ink) bg-transparent px-3 text-base font-extrabold outline-offset-2 outline-(--ink) focus-visible:outline-2"
        />
        <Segmented
          label="Unit"
          options={UNITS}
          value={unit}
          onChange={setUnit}
        />
      </div>
      <div role="group" aria-label="Quick amounts" className="flex gap-1">
        {QUICK_AMOUNTS[unit].map(({ value, label }) => (
          <button
            key={value}
            type="button"
            aria-pressed={value === amounts[unit]}
            onClick={() => setAmounts({ ...amounts, [unit]: value })}
            className="h-7 flex-1 cursor-pointer rounded-lg border-2 border-(--rule) text-xs font-bold outline-(--ink) focus-visible:outline-2 aria-pressed:border-(--ink)"
          >
            {label}
          </button>
        ))}
      </div>
      <div className="flex flex-1 flex-col">
        <p className="flex justify-between gap-2">
          <span>
            {formatGrams(quote.grams)} of {item}
          </span>
          <span className="tabular-nums">{formatRupees(quote.metal)}</span>
        </p>
        <ul className="flex flex-1 flex-col">
          <Reply>
            <span className="flex items-center gap-1.5">
              Making
              <StepButton
                label="Lower making charge"
                disabled={makingPercent === 0}
                onClick={() => setMakingPercent(makingPercent - 1)}
              >
                −
              </StepButton>
              <span className="w-8 text-center tabular-nums">
                {makingPercent}%
              </span>
              <StepButton
                label="Raise making charge"
                disabled={makingPercent === MAX_MAKING}
                onClick={() => setMakingPercent(makingPercent + 1)}
              >
                +
              </StepButton>
            </span>
            <span className="tabular-nums">{formatRupees(quote.making)}</span>
          </Reply>
          <Reply>
            <label className="flex cursor-pointer items-center gap-2">
              GST {formatGstPercent(gstPercent)}%
              <input
                type="checkbox"
                role="switch"
                checked={withGst}
                onChange={(event) => setWithGst(event.target.checked)}
                className="relative h-6 w-10 cursor-pointer appearance-none rounded-full bg-(--rule) outline-offset-2 outline-(--ink) transition-colors before:absolute before:top-1 before:left-1 before:size-4 before:rounded-full before:bg-(--ink) before:transition-transform checked:bg-(--ink) checked:before:translate-x-4 checked:before:bg-(--flood) focus-visible:outline-2"
              />
            </label>
            <span className="tabular-nums">{formatRupees(quote.gst)}</span>
          </Reply>
        </ul>
      </div>
      <p className="flex items-baseline justify-between gap-2 border-t-2 border-(--rule) pt-1.5">
        <span>{isBudget ? 'You get' : 'You pay'}</span>
        <span className="text-[22px] leading-none wide:text-[26px] font-black tracking-tight">
          {isBudget ? formatGrams(quote.grams) : formatRupees(quote.total)}
        </span>
      </p>
    </section>
  );
};
