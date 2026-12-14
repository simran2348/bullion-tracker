type SegmentedProps<T extends string> = {
  label: string;
  options: readonly { id: T; label: string }[];
  value: T;
  onChange: (id: T) => void;
  size?: 'sm' | 'lg';
};

/** A row of options where exactly one is selected. */
export const Segmented = <T extends string>({
  label,
  options,
  value,
  onChange,
  size = 'sm',
}: SegmentedProps<T>) => (
  <div
    role="group"
    aria-label={label}
    className="flex gap-0.5 rounded-xl bg-(--rule) p-1"
  >
    {options.map((option) => (
      <button
        key={option.id}
        type="button"
        aria-pressed={option.id === value}
        onClick={() => onChange(option.id)}
        className={`relative cursor-pointer rounded-lg font-bold whitespace-nowrap text-(--ink) outline-offset-2 outline-(--ink) transition-colors before:absolute before:inset-x-0 before:-inset-y-1 focus-visible:outline-2 aria-pressed:bg-(--ink) aria-pressed:text-(--flood) ${
          size === 'lg'
            ? 'h-8 flex-1 px-3 text-[13px] wide:text-[15px]'
            : 'h-7 min-w-8 flex-[1_0_auto] px-2 text-xs wide:text-[13px]'
        }`}
      >
        {option.label}
      </button>
    ))}
  </div>
);
