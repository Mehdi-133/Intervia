import z from "zod";

const createInterventionSchema = z
  .object({
    title: z.string().trim().min(1, "Title is required"),
    description: z.string().trim().min(1, "Description is required"),
    site: z.string().regex(/^[a-f\d]{24}$/i, "Site must be a valid ID"),
  })
  .strict();

export default createInterventionSchema;
