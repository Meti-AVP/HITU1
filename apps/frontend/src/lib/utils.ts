import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

/**
 * Merge Tailwind class names safely (clsx + tailwind-merge).
 * Used across all UI primitives (GlassCard, GlowButton, …).
 */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs))
}
