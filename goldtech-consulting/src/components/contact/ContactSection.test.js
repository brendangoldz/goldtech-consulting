import React from 'react';
import { render, screen } from '@testing-library/react';
import { axe } from 'jest-axe';
import { ContentContextProvider } from '../../contexts/ContentContext';
import ContactSection from './ContactSection';

function show(variant, email) {
  return render(
    <ContentContextProvider value={{
      contentReady: true,
      content: { [variant]: { contact: { email, location: 'New Jersey', socialLinks: {} } } }
    }}>
      <ContactSection variant={variant} />
    </ContentContextProvider>
  );
}

it.each([
  ['consulting', 'consulting@example.com'],
  ['marketing', 'marketing@example.com']
])('opens an email draft for the %s lane without claiming to send it', (variant, email) => {
  show(variant, email);
  expect(screen.getByRole('region', { name: 'Start Your Project' })).toBeInTheDocument();
  expect(screen.getByRole('link', { name: 'Email us' })).toHaveAttribute('href', `mailto:${email}`);
  expect(screen.queryByRole('button', { name: 'Send Message' })).not.toBeInTheDocument();
  expect(screen.queryByText(/message sent/i)).not.toBeInTheDocument();
});

it('does not render a broken email action when the address is absent', () => {
  show('consulting', '');
  expect(screen.queryByRole('link', { name: 'Email us' })).not.toBeInTheDocument();
});

it('has an accessible contact landmark and email link', async () => {
  const { container } = show('consulting', 'consulting@example.com');
  expect(await axe(container)).toHaveNoViolations();
});
