import z from "zod";
import locationSchema from "./location.validation.js";

const createSiteSchema = z
  .object({
    name: z.string().trim().min(1, "Site name is required"),
    address: z.string().trim().min(1, "Address is required"),
    sector: z.string().regex(/^[a-f\d]{24}$/i, "Sector must be a valid ID"),
    location: locationSchema,
  })
  .strict();

export const updateSiteSchema = createSiteSchema
  .partial()
  .refine((changes) => Object.values(changes).some((value) => value !== undefined), {
    message: "Provide at least one field to update",
  });

export default createSiteSchema;
