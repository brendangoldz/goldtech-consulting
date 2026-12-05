import { getCaseStudyMedia } from './caseStudyMedia';

const url = 'https://www.nightpulse.io/';
const project = { id: 'nightpulse', title: 'NightPulse' };
const capture = { src: '/projects/case-studies/nightpulse.png', websiteUrl: url };
const sourceOnly = { ...project, screenshots: [{ src: null, websiteUrl: url }] };

it('offers a website without treating a single source-only row as a screenshot', () => {
  expect(getCaseStudyMedia(sourceOnly, {})).toEqual({ websiteUrl: url, screenshots: [] });
});

it('uses the matching registered capture for a source-only case study', () => {
  expect(getCaseStudyMedia(sourceOnly, { nightpulse: capture })).toEqual({
    websiteUrl: url,
    screenshots: [{ ...capture, alt: 'NightPulse website screenshot' }]
  });
});

it('does not replace existing screenshots or use a capture from another source', () => {
  const image = { src: '/projects/curated.png', websiteUrl: url };
  expect(getCaseStudyMedia({ ...project, websiteUrl: url, screenshots: [image] }, { nightpulse: capture }).screenshots)
    .toEqual([image]);
  expect(getCaseStudyMedia(sourceOnly, { nightpulse: { ...capture, websiteUrl: 'https://example.org/' } }).screenshots)
    .toEqual([]);
});

it('preserves multiple gallery sources without picking an arbitrary primary link', () => {
  const screenshots = [
    { src: '/projects/first.png', websiteUrl: url },
    { src: '/projects/second.png', websiteUrl: 'https://example.org/' }
  ];
  expect(getCaseStudyMedia({ ...project, screenshots }, {})).toEqual({ websiteUrl: '', screenshots });
});

it('does not expose malformed source URLs as links', () => {
  expect(getCaseStudyMedia({ ...project, websiteUrl: 'javascript:alert(1)', screenshots: [null] }, {}))
    .toEqual({ websiteUrl: '', screenshots: [] });
});
