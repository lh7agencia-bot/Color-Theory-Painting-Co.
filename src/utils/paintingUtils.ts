export interface ContactFormValues {
  name: string;
  email: string;
  projectType: string;
  message: string;
}

export interface ContactValidationErrors {
  name?: string;
  email?: string;
  message?: string;
}

export type GalleryCategory = 'all' | 'interiors' | 'finishes' | 'craft';

export interface GalleryItem {
  id: string;
  title: string;
  category: Exclude<GalleryCategory, 'all'>;
  categoryLabel: string;
  imageSrc: string;
  alt: string;
  description: string;
  finishSpec: string;
}

export const WHATSAPP_NUMBER = '15618272483';
export const DISPLAY_PHONE = '+1 (561) 827-2483';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateContactForm(values: ContactFormValues): ContactValidationErrors {
  const errors: ContactValidationErrors = {};

  if (!values.name || values.name.trim().length < 2) {
    errors.name = 'Please enter your name (at least 2 characters).';
  }

  if (!values.email || !EMAIL_PATTERN.test(values.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!values.message || values.message.trim().length < 10) {
    errors.message = 'Please describe your project (at least 10 characters).';
  }

  return errors;
}

export function buildWhatsAppUrl(values?: Partial<ContactFormValues>): string {
  const baseUrl = `https://wa.me/${WHATSAPP_NUMBER}`;
  if (!values || (!values.name && !values.message && !values.projectType)) {
    const defaultText =
      'Hello Color Theory Painting Co., I would like to request a painting estimate.';
    return `${baseUrl}?text=${encodeURIComponent(defaultText)}`;
  }

  const lines = [
    'Hello Color Theory Painting Co.,',
    values.name ? `Name: ${values.name.trim()}` : '',
    values.email ? `Email: ${values.email.trim()}` : '',
    values.projectType ? `Service: ${values.projectType.trim()}` : '',
    values.message ? `Project details: ${values.message.trim()}` : '',
  ].filter(Boolean);

  return `${baseUrl}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export function buildMailtoUrl(values: ContactFormValues): string {
  const subject = `Painting Estimate Request — ${values.name.trim()} (${values.projectType.trim() || 'General Project'})`;
  const body = [
    `Name: ${values.name.trim()}`,
    `Email: ${values.email.trim()}`,
    `Project Type: ${values.projectType.trim() || 'Residential / Commercial Painting'}`,
    '',
    'Project Details:',
    values.message.trim(),
  ].join('\n');

  return `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export function filterGalleryItems(
  items: GalleryItem[],
  category: GalleryCategory
): GalleryItem[] {
  if (category === 'all') {
    return items;
  }
  return items.filter((item) => item.category === category);
}

export function getNextLightboxIndex(
  currentIndex: number,
  direction: 'next' | 'prev',
  total: number
): number {
  if (total <= 0) return 0;
  if (direction === 'next') {
    return (currentIndex + 1) % total;
  }
  return (currentIndex - 1 + total) % total;
}

export function clampComparisonPercent(value: number): number {
  if (Number.isNaN(value)) return 50;
  return Math.min(96, Math.max(4, Math.round(value * 10) / 10));
}

export function computeComparisonPercentFromPointer(
  clientX: number,
  rectLeft: number,
  rectWidth: number
): number {
  if (rectWidth <= 0) return 50;
  const rawPercent = ((clientX - rectLeft) / rectWidth) * 100;
  return clampComparisonPercent(rawPercent);
}

