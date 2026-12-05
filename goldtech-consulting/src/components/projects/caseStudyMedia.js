import capturedScreenshots from '../../config/caseStudyScreenshots.json';

function publicWebsiteUrl(value) {
  if (typeof value !== 'string') return '';
  try {
    const url = new URL(value.trim());
    return ['https:', 'http:'].includes(url.protocol) && !url.username && !url.password
      ? url.href : '';
  } catch {
    return '';
  }
}

export function getCaseStudyMedia(project, captures = capturedScreenshots) {
  const candidates = Array.isArray(project.screenshots) ? project.screenshots.filter(Boolean) : [];
  const sources = new Set(candidates.map(({ websiteUrl }) => publicWebsiteUrl(websiteUrl)).filter(Boolean));
  const websiteUrl = publicWebsiteUrl(project.websiteUrl)
    || (sources.size === 1 ? sources.values().next().value : '');
  const screenshots = candidates
    .filter(({ src }) => typeof src === 'string' && src.trim())
    .map((item) => ({
      ...item,
      src: item.src.trim(),
      websiteUrl: publicWebsiteUrl(item.websiteUrl) || websiteUrl
    }));

  const capture = Object.prototype.hasOwnProperty.call(captures, project.id) ? captures[project.id] : null;
  if (!screenshots.length && websiteUrl && (!sources.size || (sources.size === 1 && sources.has(websiteUrl)))
    && capture?.src && publicWebsiteUrl(capture.websiteUrl) === websiteUrl) {
    screenshots.push({ src: capture.src, websiteUrl, alt: `${project.title} website screenshot` });
  }

  return { websiteUrl, screenshots };
}
