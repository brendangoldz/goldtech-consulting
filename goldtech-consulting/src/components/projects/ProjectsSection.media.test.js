import React from 'react';
import { fireEvent, render, screen } from '@testing-library/react';
import { useContent } from '../../contexts/ContentContext';
import ProjectsSection from './ProjectsSection';

jest.mock('../../contexts/ContentContext', () => ({ useContent: jest.fn() }));
jest.mock('../shared/SectionHeader', () => ({ titleId, title }) => <h2 id={titleId}>{title}</h2>);
jest.mock('./ProjectModal', () => ({ isOpen, screenshots }) => isOpen ? (
  <div role="dialog">{screenshots.map(({ src, alt }) => <img key={src} src={src} alt={alt} />)}</div>
) : null);
jest.mock('framer-motion', () => ({
  motion: {
    article: ({ whileInView, initial, variants, viewport, ...props }) => <article {...props} />
  }
}));

const websiteUrl = 'https://www.nightpulse.io/';
const show = (screenshots) => {
  useContent.mockReturnValue({
    projects: {
      title: 'Case Studies',
      items: [{ id: 'source-only-fixture', title: 'NightPulse', screenshots }]
    }
  });
  render(<ProjectsSection />);
};

it('links to the single source without opening an empty image gallery', () => {
  show([{ src: null, websiteUrl }]);
  expect(screen.getByRole('link', { name: 'Visit NightPulse website' })).toHaveAttribute('href', websiteUrl);
  expect(screen.queryByRole('button', { name: /view (screenshot|gallery)/i })).not.toBeInTheDocument();
});

it('labels a single image as a screenshot and shows only that image', () => {
  show([{ src: '/projects/nightpulse.png', alt: 'NightPulse app', websiteUrl }, { src: '' }]);
  fireEvent.click(screen.getByRole('button', { name: 'View screenshot for NightPulse' }));
  expect(screen.getByRole('img', { name: 'NightPulse app' })).toBeInTheDocument();
});

it('keeps the gallery action for multiple actual images', () => {
  show([
    { src: '/projects/one.png', alt: 'First screenshot' },
    { src: '/projects/two.png', alt: 'Second screenshot' }
  ]);
  fireEvent.click(screen.getByRole('button', { name: 'View gallery for NightPulse' }));
  expect(screen.getAllByRole('img')).toHaveLength(2);
});
