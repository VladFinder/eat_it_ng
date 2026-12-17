import { DOCUMENT, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';

export function setPublicMetadata(
  path: 'info' | 'recipes',
  title: string,
  description: string,
  schema: Record<string, unknown>,
) {
  const url = 'https://homie-web.app/' + path;
  const document = inject(DOCUMENT);
  const meta = inject(Meta);
  inject(Title).setTitle(title);
  meta.updateTag({ name: 'description', content: description });
  meta.updateTag({ property: 'og:url', content: url });
  meta.updateTag({ property: 'og:title', content: title });
  meta.updateTag({ property: 'og:description', content: description });
  document.querySelector('link[rel="canonical"]')?.setAttribute('href', url);
  const data = document.getElementById('site-schema');
  if (data) {
    data.textContent = JSON.stringify({
      '@context': 'https://schema.org',
      ...schema,
      url,
      description,
      inLanguage: 'ru-RU',
    }).replaceAll('<', '\\u003c');
  }
}
