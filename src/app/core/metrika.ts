const counterId = 115173802;
const tagUrl = 'https://mc.yandex.ru/metrika/tag.js?id=' + counterId;
const production = 'https://homie-web.app';

type Metrika = ((...args: unknown[]) => void) & { a?: unknown[][]; l?: number };

export function installMetrika(page: Window & { ym?: Metrika }, native: boolean): void {
  const { document, location } = page;
  if (
    native ||
    location.origin !== production ||
    document.querySelector(`script[src="${tagUrl}"]`)
  ) {
    return;
  }

  const path = location.pathname.replace(/\/$/, '') || '/';
  const preview = path === '/info' || path === '/recipes';
  if (!preview && path !== '/' && path !== '/demo') return;
  const url = new URL(path, production);
  for (const [name, value] of new URLSearchParams(location.search)) {
    if (/^(utm_(source|medium|campaign|content|term)|yclid|gclid)$/i.test(name)) {
      url.searchParams.set(name, value);
    } else if (!['register', 'demo', '_ym_debug', '_ym_status-check', '_ym_lang'].includes(name)) {
      // Skip account deletion, OAuth returns, invitations and unknown application parameters.
      return;
    }
  }
  if (location.hash && !['#features', '#questions'].includes(location.hash)) return;

  // The public pages are full document navigations. Queue just one initial page view.
  const ym: Metrika = page.ym ?? ((...args: unknown[]) => (ym.a ??= []).push(args));
  ym.l ??= Date.now();
  page.ym = ym;
  const script = document.createElement('script');
  script.src = tagUrl;
  script.async = true;
  document.head.appendChild(script);

  const source = document.referrer ? new URL(document.referrer) : null;
  ym(counterId, 'init', {
    ssr: preview,
    webvisor: preview,
    clickmap: preview,
    trackLinks: preview,
    ...(preview ? { ecommerce: 'dataLayer' } : {}),
    referrer: source ? source.origin + (source.origin === production ? source.pathname : '/') : '',
    url: url.href,
    accurateTrackBounce: true,
  });
}
