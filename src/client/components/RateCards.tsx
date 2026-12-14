import { formatRupees } from '../lib/format';
import type { Purity } from '../lib/metals';

type RateCardsProps = {
  purities: Purity[];
  price: number;
  selected: string;
  onSelect: (label: string) => void;
};

export const RateCards = ({
  purities,
  price,
  selected,
  onSelect,
}: RateCardsProps) => (
  <div role="group" aria-label="Rate by purity" className="flex gap-1.5">
    {purities.map((purity) => (
      <button
        key={purity.label}
        type="button"
        aria-pressed={purity.label === selected}
        onClick={() => onSelect(purity.label)}
        className="group min-w-0 flex-1 cursor-pointer rounded-xl bg-(--surface) px-3 py-1.5 text-left outline-offset-2 outline-(--ink) transition-colors focus-visible:outline-2 aria-pressed:bg-(--ink) aria-pressed:text-(--flood)"
      >
        <span className="block text-[11px] font-semibold wide:text-xs">
          {purity.label}{' '}
          <span className="text-(--muted) group-aria-pressed:text-inherit">
            {purity.hallmark}
          </span>
        </span>
        <span className="block text-sm font-extrabold wide:text-[15px] tracking-tight">
          {formatRupees(price * purity.factor)}
        </span>
      </button>
    ))}
  </div>
);
