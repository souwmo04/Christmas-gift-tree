import { z } from "zod";
import { decorSchema } from "./tree-decor";
import { LIMITS } from "./config";
import { PATTERN_KEYS, RIBBON_KEYS, SHAPE_KEYS, WRAP_KEYS } from "./gift-styles";

/** Normalise user text: NFC, strip control / zero-width chars, tidy whitespace. */
export function cleanText(input: string, { multiline = false } = {}): string {
  let s = input.normalize("NFC");
  // remove control chars (keep \n for multiline), bidi overrides and zero-width chars
  s = s.replace(/[\u0000-\u0009\u000B-\u001F\u007F-\u009F\u200B-\u200F\u202A-\u202E\u2060-\u2064\uFEFF]/g, "");
  s = s.replace(/\r\n?/g, "\n");
  if (multiline) {
    s = s
      .split("\n")
      .map((line) => line.replace(/[ \t]+/g, " ").trimEnd())
      .join("\n")
      .replace(/\n{3,}/g, "\n\n");
  } else {
    s = s.replace(/\s+/g, " ");
  }
  return s.trim();
}

const LINK_RE = /(https?:\/\/|www\.|\b[a-z0-9-]+\.(com|net|org|ru|xyz|top|info|io|ly|biz)\b)/gi;

export function countLinks(s: string): number {
  return (s.match(LINK_RE) || []).length;
}

const text = (max: number, label: string, multiline = false) =>
  z
    .string({ error: `${label} is required.` })
    .transform((v) => cleanText(v, { multiline }))
    .pipe(
      z
        .string()
        .min(1, `${label} is required.`)
        .max(max, `${label} must be at most ${max} characters.`),
    );

export const giftInputSchema = z
  .object({
    senderName: text(LIMITS.name, "Your name"),
    title: z
      .string()
      .optional()
      .transform((v) => (v ? cleanText(v) : ""))
      .pipe(z.string().max(LIMITS.title, `Gift title must be at most ${LIMITS.title} characters.`)),
    message: text(LIMITS.message, "A message", true),
    wrap: z.enum(WRAP_KEYS),
    ribbon: z.enum(RIBBON_KEYS),
    pattern: z.enum(PATTERN_KEYS),
    shape: z.enum(SHAPE_KEYS),
    /** honeypot — real people never see or fill this */
    website: z.string().optional(),
    /** ms the form was open before submitting */
    elapsedMs: z.number().optional(),
  })
  .superRefine((v, ctx) => {
    if (countLinks(v.senderName) > 0) {
      ctx.addIssue({ code: "custom", path: ["senderName"], message: "Please leave links out of your name." });
    }
    if (countLinks(v.title) > 0) {
      ctx.addIssue({ code: "custom", path: ["title"], message: "Please leave links out of the title." });
    }
    if (countLinks(v.message) > 1) {
      ctx.addIssue({ code: "custom", path: ["message"], message: "Gifts can contain at most one link." });
    }
    if (/(.)\1{14,}/u.test(v.message)) {
      ctx.addIssue({ code: "custom", path: ["message"], message: "That message looks a little repetitive." });
    }
  });

export type GiftInput = z.output<typeof giftInputSchema>;

export const treeInputSchema = z.object({
  ownerName: text(LIMITS.treeOwner, "Your name").refine((v) => countLinks(v) === 0, {
    message: "Please leave links out of your name.",
  }),
  decor: decorSchema.optional(),
  privateGifts: z.boolean().optional(),
  website: z.string().optional(),
  elapsedMs: z.number().optional(),
});

export const TREE_ID_RE = /^[a-z0-9][a-z0-9-]{2,39}$/;
export const GIFT_ID_RE = /^[0-9a-f-]{36}$/i;

/** First error message per field, for friendly form display. */
export function fieldErrors(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!out[key]) out[key] = issue.message;
  }
  return out;
}
