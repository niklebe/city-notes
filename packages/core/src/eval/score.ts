// @feature Analysis Evaluation (analysis-evaluation)
// Scoring (design D7): Category and Origin accuracy, per-Category precision and recall, the
// most frequent confusions, and per-Attribute agreement. "Unsure" answers are counted apart.
import { ATTRIBUTE_IDS, CATEGORY_IDS, originOf, type AttributeId } from '../taxonomy';
import type { EvalCase } from './labels';
import type { CaseOutcome } from './run';

export type AttrAnswers = Partial<Record<AttributeId, string>>;

/** One Case as it is scored: what was expected and what the run answered. */
export type Item = {
  expectedCategory: string;
  category?: string;
  expectedAttributes: AttrAnswers;
  attributes?: AttrAnswers;
};

export type CategoryScore = {
  category: string;
  support: number;
  predicted: number;
  precision: number | null;
  recall: number | null;
};

export type AttributeScore = {
  attribute: AttributeId;
  /** Cases with a yes/no expectation and an answer. */
  n: number;
  /** Of those, how many answered "unsure" (excluded from agreement). */
  unsure: number;
  agreement: number | null;
  yesPrecision: number | null;
  yesRecall: number | null;
};

export type Scores = {
  /** Cases with a Category answer. */
  n: number;
  categoryAccuracy: number | null;
  originAccuracy: number | null;
  categories: CategoryScore[];
  confusions: { expected: string; got: string; count: number }[];
  attributes: AttributeScore[];
};

const ratio = (a: number, b: number) => (b === 0 ? null : a / b);

export function score(items: Item[]): Scores {
  const withCategory = items.filter((i) => i.category !== undefined);
  const hits = withCategory.filter((i) => i.category === i.expectedCategory).length;
  const originHits = withCategory.filter(
    (i) => originOf(i.category!) === originOf(i.expectedCategory),
  ).length;

  const categories: CategoryScore[] = [];
  for (const id of CATEGORY_IDS) {
    const support = withCategory.filter((i) => i.expectedCategory === id).length;
    const predicted = withCategory.filter((i) => i.category === id).length;
    if (!support && !predicted) continue;
    const tp = withCategory.filter((i) => i.expectedCategory === id && i.category === id).length;
    categories.push({
      category: id,
      support,
      predicted,
      precision: ratio(tp, predicted),
      recall: ratio(tp, support),
    });
  }

  const pairs = new Map<string, number>();
  for (const i of withCategory) {
    if (i.category === i.expectedCategory) continue;
    const k = `${i.expectedCategory}\u0000${i.category}`;
    pairs.set(k, (pairs.get(k) ?? 0) + 1);
  }
  const confusions = [...pairs]
    .map(([k, count]) => {
      const [expected, got] = k.split('\u0000') as [string, string];
      return { expected, got, count };
    })
    .sort((a, b) => b.count - a.count || a.expected.localeCompare(b.expected))
    .slice(0, 10);

  const attributes: AttributeScore[] = [];
  for (const attribute of ATTRIBUTE_IDS) {
    let n = 0;
    let unsure = 0;
    let agree = 0;
    let tp = 0;
    let fp = 0;
    let fn = 0;
    for (const i of items) {
      const want = i.expectedAttributes[attribute];
      const got = i.attributes?.[attribute];
      if ((want !== 'yes' && want !== 'no') || got === undefined) continue;
      n++;
      if (got === 'unsure') {
        unsure++;
        continue;
      }
      if (got === want) agree++;
      if (got === 'yes' && want === 'yes') tp++;
      if (got === 'yes' && want === 'no') fp++;
      if (got === 'no' && want === 'yes') fn++;
    }
    if (!n) continue;
    attributes.push({
      attribute,
      n,
      unsure,
      agreement: ratio(agree, n - unsure),
      yesPrecision: ratio(tp, tp + fp),
      yesRecall: ratio(tp, tp + fn),
    });
  }

  return {
    n: withCategory.length,
    categoryAccuracy: ratio(hits, withCategory.length),
    originAccuracy: ratio(originHits, withCategory.length),
    categories,
    confusions,
    attributes,
  };
}

/** What one Case looked like in a run, as written to `results.json`. */
export type CaseRecord = {
  id: string;
  source: EvalCase['source'];
  checked: boolean;
  expected: { category: string; attributes: AttrAnswers };
  stored?: { category: string; attributes: AttrAnswers };
  got: { category?: string; attributes?: AttrAnswers; skippedL2: boolean };
  errors: string[];
  notRun: boolean;
};

export function recordOf(c: EvalCase, o: CaseOutcome): CaseRecord {
  return {
    id: c.id,
    source: c.source,
    checked: c.checked,
    expected: { category: c.category, attributes: c.attributes },
    stored: c.stored,
    got: { category: o.category, attributes: o.attributes, skippedL2: o.skippedL2 },
    errors: o.errors,
    notRun: o.notRun,
  };
}

export type ScoredRun = { checked: Scores; drift: Scores };

/** Accuracy from checked Cases only; unchecked Cases give agreement with the stored Analysis. */
export function scoreRun(cases: CaseRecord[]): ScoredRun {
  const items = (list: CaseRecord[], useStored: boolean): Item[] =>
    list.map((c) => {
      const want = useStored ? c.stored! : c.expected;
      return {
        expectedCategory: want.category,
        category: c.got.category,
        expectedAttributes: want.attributes,
        attributes: c.got.attributes,
      };
    });
  return {
    checked: score(
      items(
        cases.filter((c) => c.checked),
        false,
      ),
    ),
    drift: score(
      items(
        cases.filter((c) => !c.checked && c.stored),
        true,
      ),
    ),
  };
}

export type CaseChange = {
  id: string;
  what: string;
  from: string | undefined;
  to: string | undefined;
  verdict: 'fixed' | 'broken' | 'changed';
};

const verdict = (expected: string | undefined, from: string | undefined, to: string | undefined) =>
  to === expected && from !== expected
    ? 'fixed'
    : from === expected && to !== expected
      ? 'broken'
      : 'changed';

/** Every Case whose Category or any Attribute answer differs between two runs. */
export function changedCases(prev: CaseRecord[], cur: CaseRecord[]): CaseChange[] {
  const before = new Map(prev.map((c) => [c.id, c]));
  const out: CaseChange[] = [];
  for (const c of cur) {
    const p = before.get(c.id);
    if (!p) continue;
    const want = c.checked ? c.expected : (c.stored ?? c.expected);
    if (p.got.category !== c.got.category)
      out.push({
        id: c.id,
        what: 'Category',
        from: p.got.category,
        to: c.got.category,
        verdict: verdict(want.category, p.got.category, c.got.category),
      });
    for (const a of ATTRIBUTE_IDS) {
      const from = p.got.attributes?.[a];
      const to = c.got.attributes?.[a];
      if (from === to) continue;
      out.push({ id: c.id, what: a, from, to, verdict: verdict(want.attributes[a], from, to) });
    }
  }
  return out;
}
