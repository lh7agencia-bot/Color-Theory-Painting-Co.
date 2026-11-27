import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildMailtoUrl,
  buildWhatsAppUrl,
  filterGalleryItems,
  getNextLightboxIndex,
  validateContactForm,
  clampComparisonPercent,
  computeComparisonPercentFromPointer,
  type GalleryItem,
} from './paintingUtils';

test('validateContactForm catches empty and invalid inputs', () => {
  const emptyErrors = validateContactForm({
    name: '',
    email: 'not-an-email',
    projectType: 'Interior Painting',
    message: 'Too short',
  });
  assert.ok(emptyErrors.name);
  assert.ok(emptyErrors.email);
  assert.ok(emptyErrors.message);
});

test('validateContactForm accepts valid contact payload', () => {
  const errors = validateContactForm({
    name: 'Elena Martinez',
    email: 'elena@example.com',
    projectType: 'Interior Painting',
    message: 'Looking to repaint 3 bedrooms and hallway trim next month.',
  });
  assert.deepEqual(errors, {});
});

test('buildWhatsAppUrl targets the exact configured WhatsApp number with encoded details', () => {
  const defaultUrl = buildWhatsAppUrl();
  assert.ok(defaultUrl.startsWith('https://wa.me/15618272483?text='));

  const customUrl = buildWhatsAppUrl({
    name: 'Marcus Reed',
    email: 'marcus@example.com',
    projectType: 'Accent Wall',
    message: 'Need a quote for living room plaster texture.',
  });
  assert.ok(customUrl.startsWith('https://wa.me/15618272483?text='));
  assert.ok(decodeURIComponent(customUrl).includes('Marcus Reed'));
  assert.ok(decodeURIComponent(customUrl).includes('Accent Wall'));
});

test('buildMailtoUrl encodes subject and body properly', () => {
  const mailto = buildMailtoUrl({
    name: 'Sofia Chen',
    email: 'sofia@example.com',
    projectType: 'Trim & Doors',
    message: 'Repainting six interior doors and baseboards.',
  });
  assert.ok(mailto.startsWith('mailto:?subject='));
  assert.ok(decodeURIComponent(mailto).includes('Sofia Chen'));
  assert.ok(decodeURIComponent(mailto).includes('Trim & Doors'));
});

test('filterGalleryItems filters accurately by category', () => {
  const sample: GalleryItem[] = [
    {
      id: '1',
      title: 'Living Room',
      category: 'interiors',
      categoryLabel: 'Interiors',
      imageSrc: '/a.jpg',
      alt: 'a',
      description: 'desc',
      finishSpec: 'Eggshell',
    },
    {
      id: '2',
      title: 'Textured Feature',
      category: 'finishes',
      categoryLabel: 'Specialty Finishes',
      imageSrc: '/b.jpg',
      alt: 'b',
      description: 'desc',
      finishSpec: 'Faux Plaster',
    },
  ];
  assert.equal(filterGalleryItems(sample, 'all').length, 2);
  assert.equal(filterGalleryItems(sample, 'interiors').length, 1);
  assert.equal(filterGalleryItems(sample, 'finishes')[0].id, '2');
});

test('getNextLightboxIndex wraps cleanly in both directions', () => {
  assert.equal(getNextLightboxIndex(0, 'prev', 6), 5);
  assert.equal(getNextLightboxIndex(5, 'next', 6), 0);
  assert.equal(getNextLightboxIndex(2, 'next', 6), 3);
  assert.equal(getNextLightboxIndex(2, 'prev', 6), 1);
});

test('clampComparisonPercent and computeComparisonPercentFromPointer stay bounded and accurate', () => {
  assert.equal(clampComparisonPercent(-15), 4);
  assert.equal(clampComparisonPercent(120), 96);
  assert.equal(clampComparisonPercent(47.34), 47.3);
  assert.equal(computeComparisonPercentFromPointer(300, 100, 400), 50);
  assert.equal(computeComparisonPercentFromPointer(100, 100, 400), 4);
  assert.equal(computeComparisonPercentFromPointer(250, 0, 0), 50);
});

