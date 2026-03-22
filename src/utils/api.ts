import { GoogleGenAI, Type, FunctionDeclaration } from "@google/genai";
import { SYSTEM_PROMPT } from "../data/systemPrompt";
import { Table } from "../hooks/useSchema";
import { Memory } from "../hooks/useMemory";
import { Language } from "../types";
import { executeSQL } from "./queryExecutor";

const setupDatabaseTool: FunctionDeclaration = {
  name: "setupDatabase",
  parameters: {
    type: Type.OBJECT,
    description: "Initialize the browser's SQL engine with a schema and sample data.",
    properties: {
      sql: {
        type: Type.STRING,
        description: "SQL statements (CREATE TABLE, INSERT INTO).",
      },
      explanation: {
        type: Type.STRING,
        description: "Brief explanation of setup.",
      }
    },
    required: ["sql", "explanation"],
  },
};

export async function sendMessageToAI(
  messages: { role: 'user' | 'model', content: string }[],
  schema: Table[],
  memories: Memory[] = [],
  language: Language = 'English'
) {
  const apiKey = process.env.API_KEY;

  if (!apiKey || apiKey === 'MY_API_KEY' || apiKey.trim() === '') {
    throw new Error("API key is missing.");
  }

  const ai = new GoogleGenAI({ apiKey });

  const chatMessages = messages.map(m => ({
    role: m.role,
    parts: [{ text: m.content }]
  }));

  const schemaContext = schema.map(table => {
    const columns = table.columns.map(col =>
      `${col.name} (${col.type}${col.primaryKey ? ', primary key' : ''}${col.foreignKey ? `, foreign key to ${col.foreignKey}` : ''})`
    ).join(', ');
    return `- Table: ${table.name} (${columns})`;
  }).join('\n');

  const memoryContext = memories.length > 0
    ? memories.map(m => `- ${m.content}`).join('\n')
    : "No previous memories stored.";

  const dynamicSystemPrompt = `${SYSTEM_PROMPT}

DATABASE SCHEMA CONTEXT:
${schemaContext}

USER CONTEXTUAL MEMORY:
${memoryContext}

CRITICAL: Respond in ${language}. SQL/DAX stays standard.`;

  // 🔥 FIRST CALL (Smart model + fallback)
  let response;

  try {
    response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: chatMessages,
      config: {
        systemInstruction: dynamicSystemPrompt,
        temperature: 0.1,
        tools: [{ functionDeclarations: [setupDatabaseTool] }],
      },
    });
  } catch {
    response = await ai.models.generateContent({
      model: "gemini-2.5-flash-lite",
      contents: chatMessages,
      config: {
        systemInstruction: dynamicSystemPrompt,
        temperature: 0.1,
        tools: [{ functionDeclarations: [setupDatabaseTool] }],
      },
    });
  }

  let finalResponse = response;
  const functionCalls = response.functionCalls;

  // 🔥 HANDLE TOOL CALLS
  if (functionCalls) {
    const functionResponses = [];

    for (const call of functionCalls) {
      if (call.name === 'setupDatabase') {
        const { sql, explanation } = call.args as { sql: string, explanation: string };

        try {
          await executeSQL(sql);
          functionResponses.push({
            name: call.name,
            response: { content: `Executed SQL. ${explanation}` },
            id: call.id
          });
        } catch (err: any) {
          functionResponses.push({
            name: call.name,
            response: { error: err.message },
            id: call.id
          });
        }
      }
    }

    // 🔥 SECOND CALL ONLY IF NEEDED
    if (functionResponses.length > 0 && !response.text) {
      const secondResponse = await ai.models.generateContent({
        model: "gemini-2.5-flash-lite",
        contents: [
          ...chatMessages,
          { role: 'model', parts: response.candidates[0].content.parts },
          { role: 'user', parts: functionResponses.map(r => ({ functionResponse: r })) }
        ],
        config: {
          systemInstruction: dynamicSystemPrompt,
          temperature: 0.1,
          tools: [{ functionDeclarations: [setupDatabaseTool] }],
        },
      });

      finalResponse = secondResponse;
    }
  }

  const parts = finalResponse.candidates?.[0]?.content?.parts || [];

const text = parts
  .filter((p: any) => p.text)
  .map((p: any) => p.text)
  .join("\n");

return text || "Done. What next?";
}