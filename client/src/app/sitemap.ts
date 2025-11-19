export default function sitemap() {
  const baseUrl = 'https://kyroxi.com';

  const staticPages = [
    `${baseUrl}/`,
    `${baseUrl}/shop`,
    `${baseUrl}/about`,
    `${baseUrl}/contact`,
  ];

  const productPages = [
    `${baseUrl}/product/black-tee`,
    // add your product slugs dynamically from DB in real app
  ];

  return [
    ...staticPages.map((url) => ({ url, lastModified: new Date() })),
    ...productPages.map((url) => ({ url, lastModified: new Date() })),
  ];
}
