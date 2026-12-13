import z from "zod";

export const sectorStatisticsPeriodSchema = z.object({
  from: z.iso.date().optional(),
  to: z.iso.date().optional(),
}).strict().refine(({ from, to }) => !from || !to || from <= to);
