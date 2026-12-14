import { readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { add, parse } from '../shortcodes.js';

const __dirname = dirname(fileURLToPath(import.meta.url));

// API

describe('API', () => {
  it('provides a proper interface', () => {
    expect(typeof add).toBe('function');
    expect(typeof parse).toBe('function');
  });
});

// Parsing

describe('Parsing', () => {
  add(
    'youtube',
    (attrs) =>
      `<div class="youtube" style="padding-top:${
        (100 / parseInt(attrs.width, 10)) * parseInt(attrs.height, 10)
      }%"><iframe src="https://www.youtube.com/embed/${
        attrs.youtube
      }" frameborder="0"></iframe></div>`,
  );

  add({
    pow: (attrs) => String(parseInt(attrs.pow, 10) ** 2),
    sqrt: (attrs) => String(Math.sqrt(parseInt(attrs.sqrt, 10))),
  });

  ['works', 'parameters', 'ignore'].forEach((test) => {
    const input = readFileSync(
      resolve(__dirname, 'fixtures', `${test}.txt`),
      'utf8',
    );

    it(test, () => {
      expect(parse(input)).toMatchSnapshot();
    });
  });

  it('ignores inherited object properties', () => {
    const input = '(constructor: a) (toString: b) (__proto__: c)';

    expect(parse(input)).toEqual(input);
    expect(parse(input, {})).toEqual(input);
  });

  it('ignores names without a callback', () => {
    add('nothing');

    expect(parse('(nothing: a)')).toEqual('(nothing: a)');
  });

  it('allows registering __proto__ as shortcode name', () => {
    add('__proto__', (attrs) => `[${attrs.__proto__}]`);

    expect(parse('(__proto__: a)')).toEqual('[a]');
  });

  it('accepts handlers per call instead of the global registry', () => {
    const handlers = {
      pow: (attrs: Record<string, string>) => `pow ${attrs.pow}`,
    };

    expect(parse('(pow: 2) (sqrt: 9)', handlers)).toEqual('pow 2 (sqrt: 9)');
    expect(parse('(pow: 2)')).toEqual('4');
  });
});
