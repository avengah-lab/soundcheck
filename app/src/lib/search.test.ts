import { describe, expect, it } from 'vitest';
import { buildIndex, search } from './search';
import { csvCell, toCsv } from './csv';

const index = buildIndex();
const top = (q: string, n = 3) => search(q, index).slice(0, n).map((h) => h.doc.id);

describe('offline search (spec examples)', () => {
  it.each([
    ['muddy vocal', ['lead-vocal-eq', 'muddy-vocal', 'lead-vocal-eq-warm']],
    ['muddy voice', ['lead-vocal-eq', 'muddy-vocal', 'lead-vocal-eq-warm']],
    ['breathing loud', ['loud-breaths', 'vocal-breaths']],
    ['breathing', ['loud-breaths', 'vocal-breaths', 'lead-vocal-comp']],
    ['kick no punch', ['kick-no-punch', 'kick-eq', 'kick-comp']],
    ['kick', ['kick-eq', 'kick-comp', 'kick-gate']],
    ['track masking vocals', ['track-masking', 'tracks-vocal-space']],
    ['monitor feedback', ['feedback', 'wedge-ringout']],
    ['sibilance', ['sibilance', 'lead-vocal-deess']],
    ['compressor', ['compressor', 'lead-vocal-comp']],
    ['pre-fader', ['prepost-sends', 'monitor-changes', 'prepost']]
  ])('"%s" returns relevant guidance at the top', (q, expected) => {
    const ids = top(q, 4);
    expect(ids.some((id) => expected.includes(id)), `${q} → ${ids.join(', ')}`).toBe(true);
  });
  it('unknown words give an empty result (clear empty state)', () => {
    expect(search('zzzqqq flarp', index)).toEqual([]);
  });
  it('stop words alone give no results', () => {
    expect(search('the and of', index)).toEqual([]);
  });
  it('searches personal notes when provided', () => {
    const withNotes = buildIndex({ 'snare-eq': 'drummer Jasmine uses a piccolo' });
    expect(search('piccolo', withNotes)[0]?.doc.id).toBe('snare-eq');
  });
  it('is deterministic', () => {
    expect(top('vocal', 10)).toEqual(top('vocal', 10));
  });
});

describe('CSV export', () => {
  it('escapes quotes, commas and newlines', () => {
    expect(csvCell('Lead "Vox", DPA\n2')).toBe('"Lead ""Vox"", DPA\n2"');
  });
  it('neutralises spreadsheet formulas', () => {
    expect(csvCell('=HYPERLINK("x")')).toBe(`"'=HYPERLINK(""x"")"`);
    expect(csvCell('+48V')).toBe("'+48V");
    expect(csvCell('-10 dB')).toBe("'-10 dB");
  });
  it('builds rows with CRLF', () => {
    expect(toCsv([['Channel', 'Name'], [1, 'Kick']])).toBe('Channel,Name\r\n1,Kick\r\n');
  });
});
