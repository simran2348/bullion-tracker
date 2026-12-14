import { useRef } from 'react';

const InfoIcon = () => (
  <svg
    viewBox="0 0 16 16"
    className="size-3.5"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    aria-hidden="true"
  >
    <circle cx="8" cy="8" r="6.6" />
    <path d="M8 7.6v3.6" />
    <circle cx="8" cy="4.9" r="1.1" fill="currentColor" stroke="none" />
  </svg>
);

/** A button that opens the fine print. Escape or a tap outside closes it. */
export const Disclaimer = () => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const close = () => dialogRef.current?.close();
  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => dialogRef.current?.showModal()}
        className="relative flex h-7 shrink-0 cursor-pointer items-center gap-1 rounded-lg bg-(--rule) pr-2.5 pl-2 text-[11px] font-bold text-(--ink) outline-offset-2 outline-(--ink) before:absolute before:inset-x-0 before:-inset-y-1.5 focus-visible:outline-2 wide:text-xs"
      >
        <InfoIcon />
        Disclaimer
      </button>
      <dialog
        ref={dialogRef}
        aria-labelledby="disclaimer-title"
        // The panel fills the dialog, so only a tap outside lands on it.
        onClick={(event) => {
          if (event.target === event.currentTarget) close();
        }}
        className="m-auto w-[calc(100%-2rem)] max-w-[380px] rounded-2xl bg-(--surface) text-(--ink) backdrop:bg-black/60"
      >
        <div className="flex flex-col gap-3 p-4 text-[13px] leading-snug font-medium wide:text-sm">
          <h2
            id="disclaimer-title"
            className="text-lg leading-none font-black tracking-tight"
          >
            Disclaimer
          </h2>
          <ul className="flex list-disc flex-col gap-2 pl-4">
            <li>
              Rates as published by the India Bullion and Jewellers Association
              (ibjarates.com), without GST and making charges.
            </li>
            <li>
              IBJA sets rates twice each working day, so these are not live
              market prices.
            </li>
            <li>
              Rates for 925 silver and 950 platinum are worked out from IBJA’s
              999 rate.
            </li>
            <li>
              Calculator totals are estimates. Your jeweller’s price will
              differ.
            </li>
            <li>
              This is for information only. It is not financial advice, and IBJA
              does not run or endorse this app.
            </li>
          </ul>
          <button
            type="button"
            onClick={close}
            className="h-9 cursor-pointer rounded-xl bg-(--ink) font-bold text-(--flood) outline-offset-2 outline-(--ink) focus-visible:outline-2"
          >
            Got it
          </button>
        </div>
      </dialog>
    </>
  );
};
