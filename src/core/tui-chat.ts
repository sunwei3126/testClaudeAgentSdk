import * as readline from 'readline';
import { query, Query } from '@anthropic-ai/claude-agent-sdk';
import { utilitiesServer } from '../mcps/mcp-example-server';


export async function chatExample(prompt: string, sessionId: string | undefined) {
  let _sessionId: string | undefined

  const result: Query = query({
    prompt: prompt,
    options: {
      resume: sessionId,
      // systemPrompt 可以自定义系统提示词
      systemPrompt: "You are a helpful assistant that can use tools to get information. You can use the following tools: calculator",
      // mcpServers 是一个对象参数，传入自定义的 MCP utilitiesServer
      mcpServers: {
        utilities: utilitiesServer
      },
      // 必须在 allowedTools 里指定的工具才能使用
      // 工具的命名格式是固定的：mcp__{server_name}__{tool_name}
      // 这里就是 mcp__utilities__calculator
      allowedTools: [
        "mcp__utilities__calculator",
      ]
    }
  })
  for await (const message of result) {
    switch (message.type) {
      case 'system':
        if (message.subtype === 'init') {
          _sessionId = message.session_id
        }
        break
      case 'assistant':
        for (const msg of message.message.content) {
          if (msg.type === "text") {
            console.log(`Assistant: ${msg.text}`)
          }
          // 打印 tool_use 类型的的消息
          else if (msg.type === "tool_use") {
            process.stdout.write(`Using tool:  ${msg.name} `)
            if (msg.input && typeof msg.input === 'object' && 'expression' in msg.input) {
                // tool 得到的表达式
                process.stdout.write(` - Input: ${(msg.input as any).expression} `)
            }

            process.stdout.write('\n')
          }
        }
        break
      case 'user':
        for (const msg of message.message.content) {
          // 打印 tool_result 类型的消息
          if (typeof msg !== 'string' && 'type' in msg && msg.type === "tool_result") {
            process.stdout.write("Tool Results: ")
            if ('content' in msg && Array.isArray(msg.content)) {
              for (const result of msg.content) {
                if (typeof result !== 'string' && 'type' in result && result.type === "text" && 'text' in result) {
                  process.stdout.write(result.text as string)
                  process.stdout.write(" - ")
                }
              }
            }
            process.stdout.write('\n')
          }
        }
        break
    }
  }

  return _sessionId
}


export async function tuiChat() {

    let sessionId: string | undefined;

    const rl = readline.createInterface({
        input: process.stdin,
        output: process.stdout,
        prompt: 'User: '
    })

    rl.prompt()

    rl.on('line', async (input: string) => {
        const userInput = input.trim()
       sessionId = await chatExample(userInput, sessionId);
        rl.prompt()
    })


    rl.on('close', () => {
        console.log("exit the chat")
        process.exit(0);
    });

}