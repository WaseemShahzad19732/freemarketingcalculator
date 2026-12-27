// Share of voice: one brand's amount as a percentage of the whole set, all in the same unit.
import { InputError, isBlank, readNumber } from './number-input.js';

// Nielsen (2009): 10 points of excess share of voice went with 0.5 points of extra market share growth on average.
export const GROWTH_PER_ESOV_POINT = 0.05;

export function calculateShareOfVoice(values) {
  const own = readNumber(values.own, 'Your brand', 'own');
  let others = 0;
  let rivals = [];
  if (values.mode === 'total') {
    const total = readNumber(values.total, 'Total for the whole market', 'total', { above: true });
    if (total < own) throw new InputError('Total for the whole market: enter a total that includes your brand, so it cannot be smaller.', 'total');
    others = total - own;
  } else if (values.mode === 'competitors') {
    rivals = values.rivals
      .map((value, index) => ({ value, index }))
      .filter(({ value }) => !isBlank(value))
      .map(({ value, index }) => ({ name: `Competitor ${index + 1}`, amount: readNumber(value, `Competitor ${index + 1}`, `rival${index + 1}`) }));
    if (rivals.length === 0) throw new InputError('Competitor 1: enter at least one competitor.', 'rival1');
    others = rivals.reduce((sum, rival) => sum + rival.amount, 0);
  } else {
    throw new InputError('Choose what you know about the market.', 'mode');
  }
  const total = own + others;
  if (total === 0) throw new InputError('Enter an amount above zero for at least one brand.', 'own');
  const share = (own / total) * 100;

  const result = {
    own, others, total, share,
    rivals: rivals.map(rival => ({ ...rival, share: (rival.amount / total) * 100 })),
    marketShare: null, excess: null, growth: null, target: null, needed: null, extra: null,
  };
  if (!isBlank(values.marketShare)) {
    result.marketShare = readNumber(values.marketShare, 'Your market share (%)', 'marketShare', { max: 100 });
    result.excess = share - result.marketShare;
    // The Nielsen relationship is about advertising spend, so no other metric gets a growth figure.
    if (values.metric === 'spend') result.growth = result.excess * GROWTH_PER_ESOV_POINT;
  }
  if (!isBlank(values.target)) {
    result.target = readNumber(values.target, 'Target share of voice (%)', 'target', { max: 99 });
    if (others === 0) throw new InputError('Target share of voice (%): this needs at least one competitor amount above zero.', 'target');
    // Rivals stay level: own / (own + others) = target.
    result.needed = (result.target / (100 - result.target)) * others;
    result.extra = result.needed - own;
  }
  return result;
}
