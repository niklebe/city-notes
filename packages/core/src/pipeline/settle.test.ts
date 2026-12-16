// @feature City Note Analysis (city-note-analysis)
import { describe, expect, it } from 'vitest';
import { decideSettle, type SettleInput } from './settle';

const okJudgement: SettleInput['judgement'] = {
  category: 'pothole',
  confidence: 'high',
  remarkConflict: false,
  unclassifiableReason: null,
  errorClass: null,
  facesVisible: false,
  platesVisible: false,
};
const noPeople = { facesVisible: false, platesVisible: false };
const roadTriage = { family: 'road-surface', errorClass: null, ...noPeople };

describe('decideSettle (L3)', () => {
  it('publishes only when the layers agree with enough confidence', () => {
    const table: [string, SettleInput, ReturnType<typeof decideSettle>][] = [
      [
        'agree, high confidence: publish',
        { triage: roadTriage, judgement: okJudgement },
        { status: 'published', reason: null, agreement: 'agree' },
      ],
      [
        'agree, medium confidence: publish',
        { triage: roadTriage, judgement: { ...okJudgement, confidence: 'medium' } },
        { status: 'published', reason: null, agreement: 'agree' },
      ],
      [
        'multi-family Category agrees with either family',
        {
          triage: { family: 'pavement-walkway', errorClass: null, ...noPeople },
          judgement: { ...okJudgement, category: 'botched-repair' },
        },
        { status: 'published', reason: null, agreement: 'agree' },
      ],
      [
        'other agrees with any family but none',
        {
          triage: { family: 'waste', errorClass: null, ...noPeople },
          judgement: { ...okJudgement, category: 'other' },
        },
        { status: 'published', reason: null, agreement: 'agree' },
      ],
      [
        'disagree: trash vs broken pavement',
        {
          triage: { family: 'waste', errorClass: null, ...noPeople },
          judgement: { ...okJudgement, category: 'broken-pavement' },
        },
        { status: 'needs-review', reason: 'layer_disagreement', agreement: 'disagree' },
      ],
      [
        'agree but low L2 confidence',
        { triage: roadTriage, judgement: { ...okJudgement, confidence: 'low' } },
        { status: 'needs-review', reason: 'low_confidence', agreement: 'agree' },
      ],
      [
        'L1 could not run: not_checked',
        {
          triage: { family: null, errorClass: 'transient,transient', ...noPeople },
          judgement: okJudgement,
        },
        { status: 'needs-review', reason: 'not_checked', agreement: 'not_checked' },
      ],
      [
        'no Triage at all: not_checked',
        { triage: null, judgement: okJudgement },
        { status: 'needs-review', reason: 'not_checked', agreement: 'not_checked' },
      ],
      [
        'Remark contradicts the photo',
        { triage: roadTriage, judgement: { ...okJudgement, remarkConflict: true } },
        { status: 'needs-review', reason: 'remark_conflict', agreement: 'agree' },
      ],
      [
        'unclassifiable from L2',
        {
          triage: { family: 'none', errorClass: null, ...noPeople },
          judgement: {
            ...okJudgement,
            category: 'unclassifiable',
            unclassifiableReason: 'too dark to tell',
          },
        },
        { status: 'needs-review', reason: 'unclassifiable', agreement: 'agree' },
      ],
      [
        'L1 skipped L2: no problem visible',
        {
          triage: { family: 'none', errorClass: null, ...noPeople },
          judgement: {
            ...okJudgement,
            category: 'unclassifiable',
            confidence: null,
            unclassifiableReason: 'no_problem_visible',
          },
        },
        { status: 'needs-review', reason: 'no_problem_visible', agreement: 'agree' },
      ],
      [
        'L2 output invalid twice',
        {
          triage: roadTriage,
          judgement: { ...okJudgement, category: null, errorClass: 'invalid-output' },
        },
        { status: 'needs-review', reason: 'invalid_output', agreement: 'not_checked' },
      ],
      [
        'L2 refused',
        {
          triage: roadTriage,
          judgement: { ...okJudgement, category: null, errorClass: 'content' },
        },
        { status: 'needs-review', reason: 'content_refused', agreement: 'not_checked' },
      ],
      [
        'agree, but L2 reads a number plate that L1 missed',
        { triage: roadTriage, judgement: { ...okJudgement, platesVisible: true } },
        { status: 'needs-review', reason: 'faces_or_plates', agreement: 'agree' },
      ],
      [
        'agree, but L1 sees a face that L2 missed',
        { triage: { ...roadTriage, facesVisible: true }, judgement: okJudgement },
        { status: 'needs-review', reason: 'faces_or_plates', agreement: 'agree' },
      ],
      [
        'Judgement from before L2 asked (null): L1 alone decides',
        {
          triage: roadTriage,
          judgement: { ...okJudgement, facesVisible: null, platesVisible: null },
        },
        { status: 'published', reason: null, agreement: 'agree' },
      ],
    ];
    for (const [name, input, expected] of table) {
      expect(decideSettle(input), name).toEqual(expected);
    }
  });
});
