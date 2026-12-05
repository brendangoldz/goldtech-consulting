jest.mock('./client', () => ({ sanityClient: { fetch: jest.fn() } }));

function setup() {
  jest.resetModules();
  return { ...require('./loaders'), fetch: require('./client').sanityClient.fetch };
}

it('fills a missing site lane without replacing the published lane', async () => {
  const { loadContent, fetch } = setup();
  fetch.mockResolvedValueOnce([{ variant: 'consulting', heroHeading: { line1: 'Custom consulting' } }])
    .mockResolvedValueOnce([{ title: 'Custom service' }]).mockResolvedValueOnce([]);
  const result = await loadContent();
  expect(result.consulting.hero.heading.line1).toBe('Custom consulting');
  expect(result.consulting.services.items[0].title).toBe('Custom service');
  expect(result.marketing.hero.heading.line1).toBeTruthy();
  expect(result.marketing.contact.socialLinks).toBeDefined();
});

it('keeps published config and borrows services only for the failed request', async () => {
  const { loadContent, fetch } = setup();
  fetch.mockResolvedValueOnce([
    { variant: 'consulting', heroHeading: { line1: 'Custom consulting' } },
    { variant: 'marketing', heroHeading: { line1: 'Custom marketing' } }
  ]).mockRejectedValueOnce(new Error('Consulting services unavailable')).mockResolvedValueOnce([]);
  const result = await loadContent();
  expect(result.consulting.hero.heading.line1).toBe('Custom consulting');
  expect(result.consulting.services.items.length).toBeGreaterThan(0);
  expect(result.marketing.hero.heading.line1).toBe('Custom marketing');
  expect(result.marketing.services.items).toEqual([]);
});

it('coalesces concurrent loads and falls back when Sanity is offline', async () => {
  const { loadContent, fetch } = setup();
  fetch.mockRejectedValue(new Error('CMS offline'));
  const [one, two] = await Promise.all([loadContent(), loadContent()]);
  expect(one).toBe(two);
  expect(fetch).toHaveBeenCalledTimes(3);
  expect(one.consulting.hero.heading.line1).toBeTruthy();
  expect(one.marketing.hero.heading.line1).toBeTruthy();
});

it('falls through from a cached blog-list miss to an article lookup', async () => {
  const { loadBlogPosts, getBlogPostBySlug, fetch } = setup();
  fetch.mockResolvedValueOnce([]).mockResolvedValueOnce({ slug: 'new-post', title: 'New post' });
  await loadBlogPosts();
  expect(await getBlogPostBySlug('new-post')).toMatchObject({ title: 'New post' });
  expect(fetch).toHaveBeenCalledTimes(2);
});
