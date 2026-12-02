// Data contract for characters (cast.json). Shared by the browser engine and the Node validator.
import { z } from "zod";

const hex = z.string().regex(/^#[0-9a-fA-F]{6}$/, "expected a #rrggbb colour");
export const HAIR_STYLES = ["sidePart", "bob", "long", "ponytail", "tufts", "bun", "curly", "spikyTop", "animeSpiky", "fluffyWolf", "bald", "beanie", "rainHat"] as const;
export const ACCESSORY_IDS = ["goggles", "chain", "glasses", "scarf", "collar", "headphones", "headphonesOn", "wristCounter"] as const;

const torso = z.discriminatedUnion("kind", [
  z.object({ kind: z.literal("plain"), color: hex }).strict(),
  z.object({ kind: z.literal("varsity"), color: hex, strip: hex, trim: hex.optional() }).strict(),
  z.object({ kind: z.literal("streetJacket"), color: hex, inner: hex, accent: hex }).strict(),
  z.object({ kind: z.literal("stripes"), color: hex, color2: hex, bands: z.number().int().min(2).max(12).optional() }).strict(),
  z.object({ kind: z.literal("plaid"), color: hex, color2: hex }).strict(),
  z.object({ kind: z.literal("coat"), color: hex, trim: hex }).strict(),
]);

export const characterDef = z.object({
  skin: hex,
  hair: z.object({ style: z.enum(HAIR_STYLES), color: hex, highlight: hex.optional() }).strict(),
  accessories: z.array(z.enum(ACCESSORY_IDS)).optional(),
  accessoryAccent: hex.optional(),
  counterText: z.string().max(4).optional(),
  overhead: z.object({
    text: z.string().min(1).max(3),
    color: hex,
    color2: hex.optional(),
    glow: z.number().min(0).max(4).optional(),
    smudge: z.boolean().optional(),
  }).strict().optional(),
  outfit: z.object({
    torso,
    sleeves: z.object({ color: hex, length: z.number().min(0).max(1).optional(), cuff: hex.optional() }).strict().optional(),
    legs: z.object({ color: hex, length: z.number().min(0).max(1).optional(), shoes: hex.optional() }).strict(),
    muddy: z.boolean().optional(),
  }).strict(),
}).strict();

export const castFile = z.record(z.string().regex(/^[a-z][a-zA-Z0-9_]*$/), characterDef);
export type CharacterDef = z.infer<typeof characterDef>;
export type CastFile = z.infer<typeof castFile>;
