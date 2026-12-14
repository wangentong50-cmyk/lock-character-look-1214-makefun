import { chmodSync, mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

// Dense numbered formula: lock identity once, paste the anchor block
// verbatim into every shot, generate audio before lip-sync, then QC.
// Original character: teal bob, amber eyes, red scarf, cream overalls.
const lock =
  "1 LOCK: sheet (front/side/3-4, expressions, poses); anchors: round " +
  "face, teal bob, amber eyes, red scarf, cream overalls, 3-head " +
  "proportions, palette teal/red/cream; save ref.png, seed 4217, " +
  "LoRA/adapter if supported.";
const shot =
  "2 SHOT: '[anchors verbatim], [action/emotion], [set/props], " +
  "[wide/mid/close], slow push-in, soft key light, flat 2D storybook; " +
  "negative: extra fingers, hair/outfit change, warped face, text.' " +
  "Change only action/camera.";
const continuity =
  "3 CONTINUITY: same seed, reference strength 0.75, wardrobe/prop " +
  "list per scene, last frame seeds next first frame, cut on motion.";
const sound =
  "4 VOICE: one voice profile (warm alto, 150 wpm), 0.4s pauses, " +
  "audio first then lip-sync to it, room tone -30dB, music ducked " +
  "-18dB under dialogue, SFX on action beats.";
const qc =
  "5 QC/EXPORT: check face/hands/scarf per shot, deflicker, " +
  "interpolate 24fps, upscale 1080p H.264, -14 LUFS. FIX drift: raise " +
  "reference; flicker: lower motion; lip-sync: shorten lines.";
const stages = [lock, shot, continuity, sound, qc];
const entry = stages.join(" ");
// Each stage must carry a concrete default (a number), not just advice.
for (const [i, stage] of stages.entries())
  if (!/\d/.test(stage)) throw new Error(`gate: stage ${i + 1} has no concrete default`);

// Gate: 1-1000 characters, all five stages present in order.
let cursor = -1;
for (const stage of ["1 LOCK", "2 SHOT", "3 CONTINUITY", "4 VOICE", "5 QC"]) {
  const at = entry.indexOf(stage);
  if (at <= cursor) throw new Error(`gate: stage ${stage} missing or out of order`);
  cursor = at;
}
for (const must of ["seed", "negative:", "lip-sync", "1080p", "FIX"])
  if (!entry.includes(must)) throw new Error(`gate: missing ${must}`);
if (entry.length < 1 || entry.length > 1000)
  throw new Error(`gate: ${entry.length} chars outside 1-1000`);

const out = process.env.ENTRY_OUT ?? "/output/entry.txt";
mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, entry + "\n", { encoding: "utf8", mode: 0o644 });
chmodSync(out, 0o644); // umask would otherwise strip it to 640
console.log(`wrote ${entry.length} chars to ${out}`);
