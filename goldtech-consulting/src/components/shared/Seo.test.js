import React from 'react';
import { render, waitFor } from '@testing-library/react';
import { HelmetProvider } from 'react-helmet-async';
import Seo from './Seo';

function show(props) {
  return render(
    <HelmetProvider>
      <Seo title="Example | GoldTech" description="An example page." path="/consulting" {...props} />
    </HelmetProvider>
  );
}

it('uses the same canonical host as the production redirect and sitemap', async () => {
  show();
  await waitFor(() => expect(document.head.querySelector('[rel="canonical"]'))
    .toHaveAttribute('href', 'https://www.goldtech-consulting.com/consulting'));
});

it('supports excluding non-content pages from indexing', async () => {
  show({ noIndex: true });
  await waitFor(() => expect(document.head.querySelector('meta[name=robots]'))
    .toHaveAttribute('content', 'noindex, follow'));
});
