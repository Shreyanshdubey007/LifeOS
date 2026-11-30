import {describe,it,expect} from 'vitest';
import {nextOccurrence} from './data';
describe('task recurrence',()=>{
 it('advances daily and weekly occurrences',()=>{expect(nextOccurrence('2026-11-28T09:30','daily')).toBe('2026-11-29T09:30');expect(nextOccurrence('2026-11-28T09:30','weekly')).toBe('2026-12-05T09:30')});
 it('clamps end-of-month dates',()=>expect(nextOccurrence('2026-01-31T18:00','monthly')).toBe('2026-02-28T18:00'));
 it('handles leap years',()=>expect(nextOccurrence('2024-02-29T10:00','yearly')).toBe('2025-02-28T10:00'));
 it('does not recur one-off tasks',()=>expect(nextOccurrence('2026-11-28T09:30','none')).toBe(null));
});
