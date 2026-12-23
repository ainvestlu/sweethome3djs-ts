// What the look specs share (ui-look.spec.ts and the look tests that follow it): the computed value of a CSS property and the WCAG contrast of two computed colours.
import type { Locator } from '@playwright/test';

/** The computed value of a CSS property of the element `locator` finds. */
export function computed(locator: Locator, property: string): Promise<string> {
  return locator.evaluate((element, name) => getComputedStyle(element).getPropertyValue(name), property);
}

/** One computed colour, `rgb(r, g, b)` or `rgba(r, g, b, a)`, as red, green, blue and alpha. */
function parseColour(colour: string): readonly [number, number, number, number] {
  const numbers = colour.match(/[\d.]+/g)?.map(Number) ?? [];
  if (!/^rgba?\(/.test(colour) || numbers.length < 3) throw new Error(`not a computed rgb colour: ${colour}`);
  return [numbers[0] ?? 0, numbers[1] ?? 0, numbers[2] ?? 0, numbers[3] ?? 1];
}

/** The WCAG relative luminance of a colour given as red, green, blue (0 to 255). */
function luminance([red, green, blue]: readonly [number, number, number, number]): number {
  const [r, g, b] = [red, green, blue].map((channel) => {
    const value = channel / 255;
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * (r ?? 0) + 0.7152 * (g ?? 0) + 0.0722 * (b ?? 0);
}

/** The WCAG contrast ratio (1 to 21) of the computed colour `fg` over the computed colour `bg`; a translucent `fg` is composited over `bg` first. */
export function contrast(fg: string, bg: string): number {
  const back = parseColour(bg);
  const front = parseColour(fg);
  const mixed = [0, 1, 2].map((i) => (front[i] ?? 0) * front[3] + (back[i] ?? 0) * (1 - front[3]));
  const lights = [luminance([mixed[0] ?? 0, mixed[1] ?? 0, mixed[2] ?? 0, 1]), luminance(back)];
  return (Math.max(...lights) + 0.05) / (Math.min(...lights) + 0.05);
}
