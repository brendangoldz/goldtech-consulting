import React from 'react';
import { render, screen } from '@testing-library/react';
import { HelmetProvider } from 'react-helmet-async';
import App from './App';

jest.mock('./hooks/useVantaDots', () => ({ __esModule: true, default: () => ({ isVantaEnabled: false }) }));

function show(path) {
  window.history.replaceState({}, '', path);
  return render(<HelmetProvider><App /></HelmetProvider>);
}

it('offers both business lanes at the root', async () => {
  show('/');
  expect(await screen.findByRole('heading', { name: 'Choose Your Path' })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /navigate to goldtech consulting/i })).toBeInTheDocument();
  expect(screen.getByRole('button', { name: /navigate to goldtech marketing/i })).toBeInTheDocument();
});

it('opens a consulting deep link and exposes the actual skip target', async () => {
  show('/consulting');
  expect(await screen.findByRole('main')).toHaveAttribute('id', 'main-content');
  expect(screen.getByRole('link', { name: /skip to main content/i })).toHaveAttribute('href', '#main-content');
  expect(await screen.findByRole('link', { name: 'Email us' })).toHaveAttribute('href', expect.stringContaining('mailto:'));
});

it('returns a usable navigation link for an unknown route', async () => {
  show('/not-a-real-goldtech-route');
  expect(await screen.findByRole('heading', { name: 'Page not found' })).toBeInTheDocument();
  const link = screen.getByRole('link', { name: 'Go to Consulting' });
  expect(link).toHaveAttribute('href', '/consulting');
  expect(link.querySelector('button')).toBeNull();
});
