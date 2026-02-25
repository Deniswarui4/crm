import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(amount: number | string, currency?: string): string {
  const num = typeof amount === 'string' ? parseFloat(amount) : amount;
  
  // Default to KES if no currency provided
  const curr = currency || 'KES';
  
  // Use appropriate locale based on currency
  let locale = 'en-US';
  if (curr === 'KES') locale = 'en-KE';
  else if (curr === 'GBP') locale = 'en-GB';
  else if (curr === 'EUR') locale = 'de-DE';
  
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency: curr,
  }).format(num);
}

export function formatDate(date: Date | string): string {
  const d = typeof date === 'string' ? new Date(date) : date;
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(d);
}
