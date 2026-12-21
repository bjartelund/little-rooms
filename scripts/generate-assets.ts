// Development-time asset generation via Vertex AI (ADC). Usage:
//   npm run assets:generate -- [--only id,id] [--force]
// Raw model output goes to assets-work/raw (never into public/). Prompts + metadata
// are saved to scripts/metadata/<id>.json. Existing raw files are never overwritten without --force.
import { GoogleGenAI } from '@google/genai';
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { PHASE_A, PHASE_B, ROOM_PROMPT, STYLE_BOARD_PROMPT, stickerPrompt, type AssetDef } from './prompts.ts';

const MODEL = 'gemini-nano-banana-3';
const arg = (n: string) => { const i = process.argv.indexOf(`--${n}`); return i < 0 ? undefined : process.argv[i + 1] ?? 'true'; };
const force = process.argv.includes('--force');
const only = arg('only')?.split(',');
const project = process.env.GOOGLE_CLOUD_PROJECT ?? execSync('gcloud config get-value project', { encoding: 'utf8' }).trim();
const ai = new GoogleGenAI({ vertexai: true, project, location: 'global' }); // ADC, no keys

const RAW = 'assets-work/raw';
fs.mkdirSync(RAW, { recursive: true });
fs.mkdirSync('scripts/metadata', { recursive: true });
const rawPath = (id: string) => path.join(RAW, `${id}.jpg`);

async function generate(def: AssetDef, styleRefs: Buffer[] = []) {
  const prompt = def.kind === 'style' ? STYLE_BOARD_PROMPT : def.kind === 'room' ? ROOM_PROMPT : stickerPrompt(def.subject!);
  const parts: any[] = [];
  if (def.kind !== 'style') for (const ref of styleRefs) parts.push({ inlineData: { mimeType: 'image/jpeg', data: ref.toString('base64') } });
  parts.push({ text: prompt });
  const aspectRatio = def.kind === 'room' ? '4:3' : '1:1';
  let r;
  for (let attempt = 0; ; attempt++) {
    try { r = await ai.models.generateContent({ model: MODEL, contents: [{ role: 'user', parts }], config: { responseModalities: ['IMAGE'], imageConfig: { aspectRatio } } }); break; }
    catch (e: any) {
      if (!String(e.message).includes('429') || attempt >= 5) throw e;
      const wait = 20000 * (attempt + 1); console.log(`  rate limited, retrying in ${wait / 1000}s`);
      await new Promise((res) => setTimeout(res, wait));
    }
  }
  const img = r.candidates?.[0]?.content?.parts?.find((p) => p.inlineData)?.inlineData;
  if (!img?.data) throw new Error(`no image returned (finish: ${r.candidates?.[0]?.finishReason})`);
  fs.writeFileSync(rawPath(def.id), Buffer.from(img.data, 'base64'));
  fs.writeFileSync(`scripts/metadata/${def.id}.json`, JSON.stringify({ ...def, model: MODEL, aspectRatio, usedStyleReferences: styleRefs.length, prompt, generatedAt: new Date().toISOString() }, null, 2));
}

const failures: string[] = [];
const styleDef = PHASE_A[0];
if (!only || only.includes('style-board')) {
  if (!fs.existsSync(rawPath('style-board')) || force) { console.log('generating style-board'); await generate(styleDef).catch((e) => failures.push(`style-board: ${e.message}`)); }
}
const refs = ['style-board', 'frog-king'].filter((id) => fs.existsSync(rawPath(id))).map((id) => fs.readFileSync(rawPath(id)));
for (const def of [...PHASE_A.slice(1), ...PHASE_B]) {
  if (only && !only.includes(def.id)) continue;
  if (fs.existsSync(rawPath(def.id)) && !force) { console.log(`skip ${def.id} (exists; use --force)`); continue; }
  console.log(`generating ${def.id}`);
  try { await generate(def, refs); } catch (e: any) { failures.push(`${def.id}: ${e.message}`); }
}
if (failures.length) { console.error('\nFAILED:\n' + failures.join('\n')); process.exit(1); }
console.log('done');
