import { z } from 'zod';

export const weatherQuerySchema = z.object({
  lat: z.coerce.number().min(-90).max(90),
  lon: z.coerce.number().min(-180).max(180),
  timezone: z.string().optional().default('auto')
});

export const searchQuerySchema = z.object({
  q: z.string().min(2, 'Search query must be at least 2 characters')
});

export const compareQuerySchema = z.object({
  locations: z.string().min(3, 'Locations JSON or comma separated format required')
});
