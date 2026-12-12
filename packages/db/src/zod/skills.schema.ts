import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { TbSkills, skillCategoryEnum } from "../tables";
import { z } from "zod";

export const skillsSchema = createSelectSchema(TbSkills);

export const skillsInsertSchema = createInsertSchema(TbSkills, {
  userId: z.string(),
  name: z.string().nonempty("Name is required"),
  isActive: z.boolean().default(true),
  logoUrl: z.string().url("Please Select Logo"),
  category: z.enum(skillCategoryEnum.enumValues),
  sortOrder: z.number().int().optional(),
});

export const skillsFormSchema = skillsInsertSchema.omit({ userId: true });

export type Skills = z.infer<typeof skillsSchema>;
export type SkillsInsert = z.infer<typeof skillsInsertSchema>;
export type SkillsFormValues = z.infer<typeof skillsFormSchema>;
