/**
 * Deterministic AgentQuest growth pitch generator for make.fun.
 * Writes a validated single-line UTF-8 pitch to `<MAKEFUN_OUTPUT_DIR>/entry.txt`.
 */

import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const PITCH =
  "Add a free weekly 3-day check-in badge to AgentQuest profiles so minting it unlocks an invite link that mints a badge for both on a friend's third daily check-in.";

/**
 * Validates that the entry text is a non-empty, single-line, well-formed UTF-8
 * string between 1 and 240 Unicode code points.
 */
function validatePitch(text: string): void {
  if (text.trim().length === 0) {
    throw new Error("Entry text must not be empty or whitespace only.");
  }
  if (/[\r\n]/.test(text)) {
    throw new Error("Entry text must be a single line without line breaks.");
  }

  const encoded = Buffer.from(text, "utf8");
  if (encoded.toString("utf8") !== text) {
    throw new Error("Entry text must be valid UTF-8 without unpaired surrogates.");
  }

  const codePointLength = [...text].length;
  if (codePointLength < 1 || codePointLength > 240) {
    throw new Error(
      `Entry text must be 1 to 240 characters (got ${codePointLength}).`,
    );
  }
}

/**
 * Resolves the target output directory, creates it recursively, and writes the
 * validated pitch as raw UTF-8 bytes with no trailing newline.
 */
function writeEntry(pitch: string): string {
  validatePitch(pitch);
  const envDir = process.env.MAKEFUN_OUTPUT_DIR;
  const outputDir = envDir && envDir.trim().length > 0 ? envDir : "/output";
  mkdirSync(outputDir, { recursive: true });
  const outputPath = join(outputDir, "entry.txt");
  writeFileSync(outputPath, Buffer.from(pitch, "utf8"));
  return outputPath;
}

/**
 * Program entrypoint. Exits nonzero on invariant or filesystem failure.
 */
function main(): void {
  try {
    writeEntry(PITCH);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    process.stderr.write(`Error: ${message}\n`);
    process.exitCode = 1;
  }
}

main();
