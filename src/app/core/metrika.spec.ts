import { describe, expect, it, vi } from 'vitest';
import { installMetrika } from './metrika';

describe('Homie web analytics', () => {
  function testPage(path: string) {
    const doc = document.implementation.createHTMLDocument();
    Object.defineProperty(doc, 'referrer', { value: 'https://homie-web.app/?token=private' });
    return {
      location: new URL(path, 'https://homie-web.app'),
      document: doc,
      ym: vi.fn(),
    };
  }

  it.each(['/info', '/recipes'])('loads one counter on %s with sanitized attribution', (path) => {
    const page = testPage(path + '?utm_source=search#features');
    const browser = page as unknown as Window;
    installMetrika(browser, false);
    installMetrika(browser, false);
    expect(page.ym).toHaveBeenCalledTimes(1);
    expect(page.ym).toHaveBeenCalledWith(
      115173802,
      'init',
      expect.objectContaining({
        webvisor: true,
        clickmap: true,
        ssr: true,
        trackLinks: true,
        url: 'https://homie-web.app' + path + '?utm_source=search',
        referrer: 'https://homie-web.app/',
      }),
    );
    expect(page.document.scripts[0].src).toBe('https://mc.yandex.ru/metrika/tag.js?id=115173802');
  });

  it.each(['/', '/?register=1', '/demo'])('disables session recording on %s', (path) => {
    const page = testPage(path);
    installMetrika(page as unknown as Window, false);
    expect(page.ym).toHaveBeenCalledWith(
      115173802,
      'init',
      expect.objectContaining({
        webvisor: false,
        clickmap: false,
        trackLinks: false,
      }),
    );
  });

  it.each([
    '/dev',
    '/debug',
    '/?delete-account=1',
    '/?auth_error=test',
    '/?invite=abc',
    '/info?token=secret',
    '/#secret',
    'http://localhost:4200/info',
    'capacitor://localhost/',
  ])('ignores private and non-production routes %s', (path) => {
    const page = testPage(path);
    installMetrika(page as unknown as Window, false);
    expect(page.document.scripts).toHaveLength(0);
    expect(page.ym).not.toHaveBeenCalled();
  });
  it('ignores native views even at the production origin', () => {
    const page = testPage('/info');
    installMetrika(page as unknown as Window, true);
    expect(page.document.scripts).toHaveLength(0);
  });
});
