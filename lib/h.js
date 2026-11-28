import { z } from 'zod';
import { norm } from './units.js';
export const lineSchema = z.object({ name: z.string().trim().min(1).max(200), qty: z.union([z.string(), z.number(), z.null()]).optional().transform((v) => (v === '' || v == null ? null : String(v))), unit: z.string().trim().max(20).nullable().optional(), ingredient: z.string().nullable().optional(), subRecipe: z.string().nullable().optional() });
export const dishSchema = z.object({ name: z.string().trim().min(1).max(200), brandId: z.string().uuid(), categoryId: z.string().uuid().nullable().optional(), status: z.enum(['draft', 'published']).default('draft'), lines: z.array(lineSchema).max(200).default([]), steps: z.array(z.object({ text: z.string().trim().min(1).max(2000) })).max(100).default([]), plating: z.object({ notes: z.string().trim().max(2000).default('') }).default({ notes: '' }) });
export const nameKey = norm;
