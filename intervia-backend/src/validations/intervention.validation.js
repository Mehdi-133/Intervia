import z from "zod";

import { interventionStatuses } from "../models/schemas/intervention-history.model.js";

export const interventionIdSchema = z.string().regex(/^[a-f\d]{24}$/i);

export const interventionFiltersSchema = z.object({
  status: z.enum(interventionStatuses).optional(),
  sector: interventionIdSchema.optional(),
}).strict();

const createInterventionSchema = z
  .object({
    title: z.string().trim().min(1, "Title is required"),
    description: z.string().trim().min(1, "Description is required"),
    site: interventionIdSchema,
  })
  .strict();

export default createInterventionSchema;

export const nearbyInterventionsSchema = z.object({
  radiusKm: z.string().trim().min(1).pipe(z.coerce.number().min(0.1).max(50)),
}).strict();

export const claimInterventionSchema = z.object({ radiusKm: z.number().min(0.1).max(50) }).strict();

export const missionStatusSchema = z.object({ status: z.enum(["en_cours", "terminee"]) }).strict();

export const interventionNoteSchema = z.object({ text: z.string().trim().min(1).max(1000) }).strict();
