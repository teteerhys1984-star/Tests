import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const FONT_DIR = join(process.cwd(), 'src', 'assets', 'fonts');

describe('الموارد المحلية', () => {
  it('ملفات خط IBM Plex Sans Arabic موجودة وسليمة (woff2)', () => {
    for (const weight of ['400', '500', '600', '700']) {
      for (const subset of ['arabic', 'latin']) {
        const path = join(FONT_DIR, `IBMPlexSansArabic-${weight}-${subset}.woff2`);
        const buffer = readFileSync(path);
        expect(buffer.length).toBeGreaterThan(5000);
        expect(buffer.subarray(0, 4).toString('latin1')).toBe('wOF2');
      }
    }
  });

  it('صوتا البدء والتسليم مضمّنان محلياً بصيغة WAV', () => {
    for (const name of ['start.wav', 'submit.wav']) {
      const buffer = readFileSync(join(process.cwd(), 'src', 'assets', 'sounds', name));
      expect(buffer.length).toBeGreaterThan(1000);
      expect(buffer.subarray(0, 4).toString('latin1')).toBe('RIFF');
      expect(buffer.subarray(8, 12).toString('latin1')).toBe('WAVE');
    }
  });
});
