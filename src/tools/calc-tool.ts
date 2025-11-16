import { tool }  from "@anthropic-ai/claude-agent-sdk"
import {z} from "zod"
import { calculator } from "../utils/calculator"

export const calcTool = tool(
    "Calculator",
    "Perform a calculation using an expression string. The strings used here are executed using mathsjs evaluate function. ea " + "1.2 * (2 + 4.5)",
    {
        expression: z.string().describe("The  expression to evaluate."),
    },
    async ({ expression }) => {
        const result = calculator(expression)
        return {
            content: [
                {
                    type :'text',
                    text:  result
                }
            ]
        }
    }
)