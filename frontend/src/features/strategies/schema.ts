import { z } from "zod"

export const strategySchema = z.object({
  id: z.number(),
  name: z.string(),
})

export const strategyListSchema = z.array(strategySchema)
export type Strategy = z.infer<typeof strategySchema>
