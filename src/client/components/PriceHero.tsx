import type { Mood } from '../lib/trend';
import { ChangeBadge } from './ChangeBadge';

type PriceHeroProps = {
  title: string;
  status: string;
  /** The headline number, already formatted. */
  value: string;
  change: { percent: number; mood: Mood };
  detail: string;
};

export const PriceHero = ({
  title,
  status,
  value,
  change,
  detail,
}: PriceHeroProps) => (
  <section>
    <div className="flex items-baseline justify-between gap-2 text-xs font-semibold text-(--muted) wide:text-[13px]">
      <h1>{title}</h1>
      <span>{status}</span>
    </div>
    <div className="flex items-center justify-between gap-2">
      <p className="text-[30px] leading-[1.2] font-black tracking-[-0.03em] wide:text-[34px]">
        {value}
      </p>
      <div className="flex flex-col items-end gap-0.5 text-[11px] font-semibold wide:text-xs">
        <ChangeBadge {...change} />
        <p className="whitespace-nowrap">{detail}</p>
      </div>
    </div>
  </section>
);
