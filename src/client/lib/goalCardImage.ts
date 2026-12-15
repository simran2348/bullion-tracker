import type { Community, Milestone } from '../../shared/community';
import {
  BUDDY_ARMS,
  BUDDY_BODY,
  BUDDY_EYES,
  BUDDY_EYE_SIZE,
  BUDDY_LEGS,
  BUDDY_MOUTHS,
  BUDDY_TOP,
  POSTMARK_WAVES,
} from './buddyShapes';
import { formatCount, formatDay, formatFullDay } from './format';

/** Everything the card says, already formatted. */
export type GoalCardText = {
  /** Without the r/ in front. */
  name: string;
  goal: string;
  /** Such as "14 Dec 2026". */
  date: string;
  /** Such as "14 Dec", for the postmark. */
  postmark: string;
  members: string;
};

/** The words on the card, for the screen and the posted image alike. */
export const toGoalCardText = (
  { name, members }: Community,
  { goal, reachedAt }: Milestone
): GoalCardText => ({
  name,
  goal: formatCount(goal),
  date: formatFullDay(reachedAt),
  postmark: formatDay(reachedAt),
  members: formatCount(members),
});

/** 4:3 sits well in Reddit's feed on phones and computers. */
const WIDTH = 1200;
const HEIGHT = 900;
/** The card is laid out in the same units as on screen, then scaled up. */
const SCALE = 2.4;
const CARD_WIDTH = 420;
const PAD = 16;
const GAP = 12;
const SIDE_WIDTH = 100;
const TEXT_WIDTH = CARD_WIDTH - PAD * 2 - GAP - SIDE_WIDTH;
const STAMP = { width: 72, height: 84 };
/** The stamp, the gap below it and the two address lines. */
const SIDE_MIN_HEIGHT = STAMP.height + 32 + 46;
const FONT_FAMILY = '"Reddit Sans Variable", system-ui, sans-serif';

const font = (weight: number, size: number) =>
  `${weight} ${size}px ${FONT_FAMILY}`;

type Colours = {
  flood: string;
  surface: string;
  ink: string;
  ingot: string;
  ingotTop: string;
  outline: string;
  limb: string;
  stamp: string;
};

/** The card's own colours, so the image matches what the moderator sees. */
const readColours = (card: HTMLElement): Colours => {
  const style = getComputedStyle(card);
  const read = (name: string) => style.getPropertyValue(name).trim();
  return {
    flood: read('--flood'),
    surface: read('--surface'),
    ink: read('--ink'),
    ingot: read('--ingot'),
    ingotTop: read('--ingot-top'),
    outline: read('--outline'),
    limb: read('--limb'),
    stamp: read('--up'),
  };
};

/** Breaks text into lines, splitting a word only if it is wider than a line. */
const wrap = (
  context: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
) => {
  const lines: string[] = [];
  let line = '';
  for (const word of text.split(' ')) {
    const joined = line ? `${line} ${word}` : word;
    if (context.measureText(joined).width <= maxWidth) {
      line = joined;
      continue;
    }
    if (line) lines.push(line);
    line = '';
    for (const char of word) {
      if (line && context.measureText(line + char).width > maxWidth) {
        lines.push(line);
        line = char;
      } else {
        line += char;
      }
    }
  }
  if (line) lines.push(line);
  return lines;
};

const drawBuddy = (
  context: CanvasRenderingContext2D,
  centreX: number,
  centreY: number,
  colours: Colours
) => {
  // Drawn 50 wide, like the SVG on screen.
  const scale = 50 / 60;
  context.save();
  context.translate(centreX - 30 * scale, centreY - 27.5 * scale);
  context.scale(scale, scale);
  context.lineCap = 'round';
  context.lineJoin = 'round';
  context.lineWidth = 2.6;
  context.strokeStyle = colours.limb;
  context.stroke(new Path2D(BUDDY_LEGS));
  context.stroke(new Path2D(BUDDY_ARMS.up));
  context.strokeStyle = colours.outline;
  for (const [shape, fill] of [
    [BUDDY_TOP, colours.ingotTop],
    [BUDDY_BODY, colours.ingot],
  ] as const) {
    const path = new Path2D(shape);
    context.fillStyle = fill;
    context.fill(path);
    context.stroke(path);
  }
  context.fillStyle = colours.outline;
  for (const { cx, cy } of BUDDY_EYES) {
    context.beginPath();
    context.ellipse(cx, cy, BUDDY_EYE_SIZE.rx, BUDDY_EYE_SIZE.ry, 0, 0, 7);
    context.fill();
  }
  const mouth = new Path2D(BUDDY_MOUTHS.up);
  context.lineWidth = 2.2;
  context.fill(mouth);
  context.stroke(mouth);
  context.restore();
};

/** The stamp, with bites out of every edge like a torn postage stamp. */
const drawStamp = (
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  colours: Colours
) => {
  const { width, height } = STAMP;
  context.fillStyle = colours.ink;
  context.fillRect(x, y, width, height);
  context.fillStyle = colours.surface;
  const bite = (bx: number, by: number) => {
    context.beginPath();
    context.arc(bx, by, 3, 0, 7);
    context.fill();
  };
  for (let along = 0; along <= width; along += 12) {
    bite(x + along, y);
    bite(x + along, y + height);
  }
  for (let along = 0; along <= height; along += 12) {
    bite(x, y + along);
    bite(x + width, y + along);
  }
  context.fillStyle = colours.flood;
  context.fillRect(x + 8, y + 8, width - 16, height - 16);
  drawBuddy(context, x + width / 2, y + height / 2 + 2, colours);
};

const drawPostmark = (
  context: CanvasRenderingContext2D,
  x: number,
  y: number,
  date: string,
  colour: string
) => {
  // 112 wide on screen, from a 120 by 64 drawing, tilted 8 degrees.
  const scale = 112 / 120;
  context.save();
  context.translate(x + 56, y + 32 * scale);
  context.rotate((-8 * Math.PI) / 180);
  context.scale(scale, scale);
  context.translate(-60, -32);
  context.strokeStyle = colour;
  for (const [radius, lineWidth] of [
    [29, 2],
    [23, 1.2],
  ] as const) {
    context.lineWidth = lineWidth;
    context.beginPath();
    context.arc(32, 32, radius, 0, 7);
    context.stroke();
  }
  context.lineWidth = 2;
  context.stroke(new Path2D(POSTMARK_WAVES));
  context.fillStyle = colour;
  context.font = font(800, 13);
  context.textAlign = 'center';
  context.fillText(date, 32, 36);
  context.restore();
};

/** Draws one line of text inside a box of the given height, like CSS does. */
const text = (
  context: CanvasRenderingContext2D,
  value: string,
  x: number,
  top: number,
  lineHeight: number
) => {
  context.textBaseline = 'middle';
  context.fillText(value, x, top + lineHeight / 2);
};

const drawCard = (
  context: CanvasRenderingContext2D,
  card: GoalCardText,
  colours: Colours
) => {
  const title = { font: font(900, 26), lineHeight: 27.3 };
  const body = { size: 14, lineHeight: 19.25 };
  const footer = { font: font(600, 12), lineHeight: 16 };

  context.font = font(800, body.size);
  const nameLines = wrap(context, `r/${card.name}`, TEXT_WIDTH);
  context.font = font(600, body.size);
  const bodyLines = wrap(
    context,
    `reached ${card.goal} members on ${card.date.replaceAll(' ', '\u00a0')}.`,
    TEXT_WIDTH
  );
  const bodyHeight = (nameLines.length + bodyLines.length) * body.lineHeight;
  const textHeight =
    title.lineHeight + GAP + bodyHeight + GAP + footer.lineHeight;
  const innerHeight = Math.max(textHeight, SIDE_MIN_HEIGHT);
  const height = innerHeight + PAD * 2;

  // Centre the card and draw it in on-screen units.
  context.translate(WIDTH / 2, HEIGHT / 2);
  context.scale(SCALE, SCALE);
  context.translate(-CARD_WIDTH / 2, -height / 2);

  context.fillStyle = colours.ink;
  context.globalAlpha = 0.16;
  context.beginPath();
  context.roundRect(0, 6, CARD_WIDTH, height, 8);
  context.fill();
  context.globalAlpha = 1;
  context.fillStyle = colours.surface;
  context.beginPath();
  context.roundRect(0, 0, CARD_WIDTH, height, 8);
  context.fill();

  // Left: the news. Title at the top, thanks at the bottom, news between.
  context.fillStyle = colours.ink;
  context.textAlign = 'left';
  context.font = title.font;
  text(context, 'Goal achieved!', PAD, PAD, title.lineHeight);
  const spare = innerHeight - textHeight;
  let top = PAD + title.lineHeight + GAP + spare / 2;
  context.font = font(800, body.size);
  for (const line of nameLines) {
    text(context, line, PAD, top, body.lineHeight);
    top += body.lineHeight;
  }
  context.font = font(600, body.size);
  for (const line of bodyLines) {
    text(context, line, PAD, top, body.lineHeight);
    top += body.lineHeight;
  }
  context.font = footer.font;
  context.globalAlpha = 0.76;
  text(
    context,
    'Thank you for being here.',
    PAD,
    PAD + innerHeight - footer.lineHeight,
    footer.lineHeight
  );
  context.globalAlpha = 1;

  // Right: the stamp, the postmark over it, and the address lines.
  const side = PAD + TEXT_WIDTH + GAP;
  context.globalAlpha = 0.16;
  context.fillRect(side, PAD, 2, innerHeight);
  context.globalAlpha = 1;
  drawStamp(context, CARD_WIDTH - PAD - STAMP.width, PAD, colours);
  drawPostmark(context, side + 2 - 6, PAD + 52, card.postmark, colours.stamp);

  const addressTop = PAD + innerHeight - 46;
  const addressX = side + 2 + 12;
  const addressWidth = CARD_WIDTH - PAD - addressX;
  context.fillStyle = colours.ink;
  context.font = font(600, 12);
  text(context, 'To: all of us', addressX, addressTop, 16);
  // A count in crores is too wide for the line, so it shrinks to fit.
  const count = `${card.members} now`;
  const size = Math.min(
    12,
    (12 * addressWidth) / context.measureText(count).width
  );
  context.font = font(600, size);
  text(context, count, addressX, addressTop + 26, 16);
  context.globalAlpha = 0.16;
  context.fillRect(addressX, addressTop + 18, addressWidth, 2);
  context.fillRect(addressX, addressTop + 44, addressWidth, 2);
  context.globalAlpha = 1;
};

/**
 * Draws the goal card as a PNG for posting, in the colours of the card on
 * screen. Fonts are loaded first so the text matches the post.
 */
export const drawGoalCard = async (
  cardElement: HTMLElement,
  card: GoalCardText
) => {
  await Promise.all(
    [font(900, 26), font(800, 14), font(600, 14)].map((value) =>
      document.fonts.load(value)
    )
  );
  const canvas = document.createElement('canvas');
  canvas.width = WIDTH;
  canvas.height = HEIGHT;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Canvas is not available');
  const colours = readColours(cardElement);
  context.fillStyle = colours.flood;
  context.fillRect(0, 0, WIDTH, HEIGHT);
  drawCard(context, card, colours);
  return canvas.toDataURL('image/png');
};
