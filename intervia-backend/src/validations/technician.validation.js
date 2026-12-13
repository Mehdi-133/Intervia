import z from "zod";
import locationSchema from "./location.validation.js";

export const updatePositionSchema = z.object({ location: locationSchema }).strict();

export const updateAvailabilitySchema = z.object({ availability: z.boolean() }).strict();
