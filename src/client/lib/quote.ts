export type UnitId = 'g' | 'tola' | 'kg' | '₹';

const GRAMS_PER_UNIT = { g: 1, tola: 11.6638, kg: 1000 };

type QuoteInput = {
  amount: number;
  unit: UnitId;
  pricePerGram: number;
  makingPercent: number;
  /** The GST rate the subreddit's moderators set. */
  gstPercent: number;
  withGst: boolean;
};

export type Quote = {
  grams: number;
  metal: number;
  making: number;
  gst: number;
  total: number;
};

/** Prices a weight, or works out the weight a ₹ budget buys. */
export const getQuote = ({
  amount,
  unit,
  pricePerGram,
  makingPercent,
  gstPercent,
  withGst,
}: QuoteInput): Quote => {
  const makingRate = makingPercent / 100;
  const gstRate = withGst ? gstPercent / 100 : 0;
  const metal =
    unit === '₹'
      ? amount / ((1 + makingRate) * (1 + gstRate))
      : amount * GRAMS_PER_UNIT[unit] * pricePerGram;
  const making = metal * makingRate;
  const gst = (metal + making) * gstRate;
  return {
    grams: pricePerGram === 0 ? 0 : metal / pricePerGram,
    metal,
    making,
    gst,
    total: metal + making + gst,
  };
};
