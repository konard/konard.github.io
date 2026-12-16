// Reading, writing and editing a network in the notations of the editor of
// /network/ (issue #17). A network is a list of links [[source, target], …]
// where link i + 1 refers to links 0..n (0 is the zero link, "nothing"), as in
// configurations.js. Every notation is editable, so each of them reads what
// the others write:
//
//   math notation (theory)  λ = {1 ↦ (0, 1), 2 ↦ (2, 0)}   (N² = {…} with R → R²)
//   pairs                   01₃ 20₃                         (the gallery captions)
//   N-ary number            0120₃ = 15                      (the code as one number in base n + 1)
//   links notation          (1: 0 1) (2: 2 0)               (github.com/link-foundation/links-notation)
//
// Parsers return `{ links }` or `{ error }`, where `error` is an `{ en, ru }` text.
import { encode } from './configurations.js';
import {
  count,
  formatDecimal,
  formatLinks,
  parseLinks as readLinks,
  parseTheory,
  parseNumber as readNumber,
  formatTheory,
  parseCode as readCode,
  parseDecimal,
  removeLink as removeConfigurationLink,
  setReference as setConfigurationReference,
} from '@link-foundation/ui-components/links-view/configurations';

export { addLink, formatNumber as numberNotation } from '@link-foundation/ui-components/links-view/configurations';

const fail = (en, ru) => ({ error: { en, ru } });

/** `{ links }` if every link refers only to links 0..n of a nonempty network, otherwise `{ error }`. */
export function check(links) {
  const n = links.length;
  if (n < 1) return fail('A network needs at least one link.', 'В сети должна быть хотя бы одна связь.');
  if (links.some((pair) => !Array.isArray(pair) || pair.length !== 2))
    return fail('Each link needs a source and target.', 'Каждой связи нужны начало и конец.');
  const refs = links.flat();
  const badIndex = refs.findIndex((ref) => !Number.isInteger(ref) || ref < 0 || ref > n);
  if (badIndex !== -1)
    return fail(
      `A link refers to ${refs[badIndex]}, but there are only the links 0…${n}.`,
      `Связь ссылается на ${refs[badIndex]}, а есть только связи 0…${n}.`,
    );
  return { links };
}

/** The code ("01 20") of a network written as "0120", "01 20", "01-20" or "01.20"; null if it is not one. */
export function parseCode(text) {
  const source = String(text ?? '');
  const code = source.includes(',') ? source : source.replace(/[\s._-]/g, '');
  if (!/^(?:\d+|\d+,\d+(;\d+,\d+)*)$/.test(code)) return null;
  const { links } = readCode(code);
  return links ? encode(links) : null;
}

// Keep the site's contextual English and Russian diagnostics. The framework
// handles tokenization, validation and ordering in all three editor fields.
function localizedResult(parser, input) {
  const text = String(input).trim();
  const result = parser(text);
  if (result.links) return result;
  const { linkCount: n, actualBase: base, expectedBase, reference } = result.params ?? {};
  switch (result.error) {
    case 'configurations.reference':
      if (reference !== undefined)
        return fail(
          `A link refers to ${reference}, but there are only the links 0…${n}.`,
          `Связь ссылается на ${reference}, а есть только связи 0…${n}.`,
        );
      break;
    case 'configurations.name':
      if (n && (text.match(/↦|->|→|=>|:/g) ?? []).length < n)
        return fail('Name either every link or none.', 'Назовите либо все связи, либо ни одной.');
      if (n)
        return fail(`The links must be named 1…${n}, each once.`, `Связи должны называться 1…${n}, каждая один раз.`);
      break;
    case 'configurations.base':
      if (parser === parseTheory && text.includes('('))
        return fail('Every pair must have the network base.', 'У каждой пары должно быть основание сети.');
      if (text.startsWith('['))
        return fail(
          'The base must be the number of links plus one.',
          'Основание должно быть на единицу больше числа связей.',
        );
      return fail(
        `A network of ${n} ${n === 1 ? 'link' : 'links'} is written in base ${expectedBase}, not ${base}.`,
        `Сеть из ${n} ${n === 1 ? 'связи' : 'связей'} записывается в системе с основанием ${expectedBase}, а не ${base}.`,
      );
    case 'configurations.digits':
      if (parser === readNumber)
        return text.startsWith('[')
          ? fail('Every link needs two digits.', 'Каждой связи нужны две цифры.')
          : fail(
              'Every link takes two digits (source and target), so the number needs an even count of digits.',
              'Каждая связь занимает две цифры (начало и конец), поэтому цифр должно быть чётное число.',
            );
  }
  if (parser === readNumber)
    return fail('Write the digits of the number, e.g. 0120₃.', 'Запишите цифры числа, например 0120₃.');
  if (parser === readLinks) return fail('Write links as (1: 0 1) (2: 2 0).', 'Запишите связи как (1: 0 1) (2: 2 0).');
  return fail(
    'Write the links as {1 ↦ (0, 1), 2 ↦ (2, 0)} or 01₃ 20₃.',
    'Запишите связи как {1 ↦ (0, 1), 2 ↦ (2, 0)} или 01₃ 20₃.',
  );
}

export const parseNumber = (text) => localizedResult(readNumber, text);
export const parseLinks = (text) => localizedResult(readLinks, text);
export const parseMath = (text) => localizedResult(parseTheory, text);

/**
 * How many networks of `n` links there are, (n + 1)^(2n), as a BigInt: with 9
 * links it is 10^18, beyond the integers a Number holds exactly.
 */
export const countOf = count;

/** The network at position `index` among the networks of `n` links (the decimal value of the N-ary number). */
export function parseIndex(text, n) {
  const raw = String(text).replace(/[\s,_]/g, '');
  const { links } = parseDecimal(raw, n);
  if (links) return { links };
  const max = countOf(n) - 1n;
  return fail(`Write a whole number from 0 to ${max}.`, `Запишите целое число от 0 до ${max}.`);
}

/** The name of the function of a doublet network in the notation of the theory: λ (L → L²) or N² (R → R²). */
export const functionOf = (notation) => (notation === 'R' ? 'N²' : 'λ');

/** "λ: L → L × L" or "N²: R → R × R". */
export const signatureOf = (notation) => (notation === 'R' ? 'N²: R → R × R' : 'λ: L → L × L');

/** "λ = {1 ↦ (0, 1), 2 ↦ (2, 0)}". */
export const theoryNotation = (links, notation = 'L') => formatTheory(links, { set: functionOf(notation) });

/** The decimal value of the N-ary number (a string): the position of the network among those of its size. */
export const decimalOf = formatDecimal;

/** "(1: 0 1) (2: 2 0)". */
export const linksText = (links, separator = ' ') =>
  formatLinks(links, { style: 'inline' }).replaceAll(') (', () => `)${separator}(`);

/** Removes a 1-based link and renumbers remaining references. */
export const removeLink = (links, k) => removeConfigurationLink(links, k).links;

/** The editor uses a zero-based index for the selected link. */
export const setReference = (links, i, end, ref) => setConfigurationReference(links, i + 1, end, ref);
