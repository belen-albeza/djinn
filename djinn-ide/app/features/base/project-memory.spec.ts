import { it, expect, describe } from "bun:test";
import { z } from "zod";
import {
  MEMORY_SIZE,
  SHEET_WIDTH,
  decodeMemory,
  emptyMemory,
  encodeMemory,
  memoryCodec,
} from "./project-memory";

function anyMemory(): Uint8Array {
  return Uint8Array.from({ length: MEMORY_SIZE }, (_, i) => i % 16);
}

describe("encodeMemory", () => {
  it("Encodes one hex row per sheet row", () => {
    const rows = encodeMemory(emptyMemory());
    expect(rows).toHaveLength(MEMORY_SIZE / SHEET_WIDTH);
    expect(rows.every((row) => row === "0".repeat(SHEET_WIDTH))).toBe(true);
  });

  it("Puts pixel (x, y) at rows[y][x]", () => {
    const memory = emptyMemory();
    memory[2 * SHEET_WIDTH + 5] = 0x0c;
    expect(encodeMemory(memory)[2][5]).toBe("c");
  });
});

describe("decodeMemory", () => {
  it("Round-trips encoded memory", () => {
    const memory = anyMemory();
    expect(decodeMemory(encodeMemory(memory))).toEqual(memory);
  });
});

describe("memoryCodec", () => {
  it("Rejects rows with invalid characters", () => {
    const rows = encodeMemory(emptyMemory());
    rows[0] = "g".repeat(SHEET_WIDTH);
    expect(z.safeDecode(memoryCodec, rows).success).toBe(false);
  });

  it("Rejects the wrong number of rows", () => {
    const rows = encodeMemory(emptyMemory()).slice(1);
    expect(z.safeDecode(memoryCodec, rows).success).toBe(false);
  });
});
