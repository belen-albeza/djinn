import { z } from "zod";

export const SHEET_WIDTH = 128; // sprite sheet is 16x16 cells of 8x8 pixels

export const SPRITE_BYTES = SHEET_WIDTH * SHEET_WIDTH;
export const MEMORY_SIZE = SPRITE_BYTES;

const ROW_COUNT = MEMORY_SIZE / SHEET_WIDTH;
const ROW_PATTERN = new RegExp(`^[0-9a-f]{${SHEET_WIDTH}}$`);

export function emptyMemory(): Uint8Array {
  return new Uint8Array(MEMORY_SIZE);
}

// One hex string per sheet row, one char per pixel (like PICO-8's __gfx__).
export function encodeMemory(memory: Uint8Array): string[] {
  const rows: string[] = [];
  for (let start = 0; start < memory.length; start += SHEET_WIDTH) {
    const row = memory.subarray(start, start + SHEET_WIDTH);
    rows.push(Array.from(row, (byte) => (byte & 0x0f).toString(16)).join(""));
  }
  return rows;
}

export function decodeMemory(rows: string[]): Uint8Array {
  const hex = rows.join("");
  const memory = new Uint8Array(hex.length);
  for (let i = 0; i < hex.length; i++) {
    memory[i] = parseInt(hex[i], 16);
  }
  return memory;
}

export const memorySchema = z.custom<Uint8Array>(
  (val): val is Uint8Array =>
    val instanceof Uint8Array && val.length === MEMORY_SIZE,
);

export const memoryCodec = z.codec(
  z.array(z.string().regex(ROW_PATTERN)).length(ROW_COUNT),
  memorySchema,
  { decode: decodeMemory, encode: encodeMemory },
);
