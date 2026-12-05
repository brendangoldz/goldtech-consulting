import React from 'react';
import { render, screen } from '@testing-library/react';
import { axe } from 'jest-axe';
import { MemoryRouter } from 'react-router-dom';
import { ContentContextProvider } from '../../contexts/ContentContext';
import ServicesSection from './ServicesSection';

const fixture = {
  title: 'Our Services', eyebrow: 'What we do', subtitle: 'Practical help.',
  items: [
    { title: 'Automation', desc: 'Automate repetitive work.', slug: 'automation', icon: 'FaCogs' },
    { title: 'Advice', desc: 'Discuss your next project.', icon: 'FaLaptopCode' }
  ]
};

function show(variant = 'consulting', items = fixture.items) {
  const content = { [variant]: { services: { ...fixture, items } } };
  return render(
    <MemoryRouter initialEntries={[`/${variant}`]}>
      <ContentContextProvider value={{ content, contentReady: true }}>
        <ServicesSection variant={variant} />
      </ContentContextProvider>
    </MemoryRouter>
  );
}

it.each(['consulting', 'marketing'])('renders the %s service descriptions and routes', (variant) => {
  show(variant);
  expect(screen.getByRole('region', { name: 'Our Services' })).toBeInTheDocument();
  expect(screen.getByRole('heading', { name: 'Automation', level: 3 })).toBeInTheDocument();
  expect(screen.getByText('Automate repetitive work.')).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'View Automation service details' }))
    .toHaveAttribute('href', `/${variant}/services/automation`);
  expect(screen.queryByRole('link', { name: 'View Advice service details' })).not.toBeInTheDocument();
});

it('handles a configured empty services list', () => {
  show('consulting', []);
  expect(screen.getByRole('region', { name: 'Our Services' })).toBeInTheDocument();
  expect(screen.queryByRole('heading', { level: 3 })).not.toBeInTheDocument();
});

it('has no detected accessibility violations', async () => {
  const { container } = show();
  expect(await axe(container)).toHaveNoViolations();
});
