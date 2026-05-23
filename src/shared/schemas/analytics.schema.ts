import { z } from 'zod';

export const dashboardDataSchema = z.object({}).optional();

export type DashboardDataInput = z.infer<typeof dashboardDataSchema>;
