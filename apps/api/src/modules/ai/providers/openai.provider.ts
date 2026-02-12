import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import OpenAI from "openai";

interface CompletionResult {
  content: string;
  promptTokens: number;
  completionTokens: number;
  model: string;
}

@Injectable()
export class OpenAiProvider {
  private readonly client: OpenAI | null;
  private readonly model: string;

  constructor(private readonly configService: ConfigService) {
    const apiKey = this.configService.get<string>("OPENAI_API_KEY");
    this.client = apiKey ? new OpenAI({ apiKey }) : null;
    this.model = "gpt-4o-mini";
  }

  async generateCompletion(systemPrompt: string, userPrompt: string): Promise<CompletionResult> {
    if (!this.client) {
      const content = `Mock AI output:\n\n${userPrompt.slice(0, 500)}\n\n(OPENAI_API_KEY not configured)`;
      return {
        content,
        promptTokens: Math.ceil((systemPrompt.length + userPrompt.length) / 4),
        completionTokens: Math.ceil(content.length / 4),
        model: "mock-gpt"
      };
    }

    const response = await this.client.chat.completions.create({
      model: this.model,
      temperature: 0.3,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt }
      ]
    });

    const message = response.choices[0]?.message.content ?? "";
    return {
      content: message,
      promptTokens: response.usage?.prompt_tokens ?? 0,
      completionTokens: response.usage?.completion_tokens ?? 0,
      model: response.model
    };
  }

  async *streamCompletion(systemPrompt: string, userPrompt: string): AsyncGenerator<string> {
    if (!this.client) {
      yield `Mock stream chunk for prompt: ${userPrompt.slice(0, 80)}`;
      return;
    }

    const stream = await this.client.chat.completions.create({
      model: this.model,
      temperature: 0.3,
      stream: true,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt }
      ]
    });

    for await (const part of stream) {
      const chunk = part.choices[0]?.delta?.content;
      if (chunk) {
        yield chunk;
      }
    }
  }
}
