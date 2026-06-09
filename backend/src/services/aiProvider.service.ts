import { GoogleGenAI, Type } from '@google/genai';
import { Mistral } from '@mistralai/mistralai';
import { SerpService, ProductRecommendation } from './serp.service';

const searchProductsDeclaration = {
  name: "search_products_online",
  description: "Searches the internet for product recommendations based on the user's request. Always use this when the user asks for recommendations, shopping items, or mentions buying clothes/shoes/accessories.",
  parameters: {
    type: Type.OBJECT,
    properties: {
      query: {
        type: Type.STRING,
        description: "The exact search query to look for products online (e.g., 'black canvas sneakers', 'red floral summer dress')."
      }
    },
    required: ["query"],
  }
};

export class AIProviderService {
  private static ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || 'mock_key' });
  private static mistral = new Mistral({ apiKey: process.env.MISTRAL_API_KEY || 'mock_key' });

  private static getSystemPrompt(): string {
    const month = new Date().toLocaleString('default', { month: 'long' });
    let weatherSeason = 'Autumn';
    if (['December', 'January', 'February'].includes(month)) weatherSeason = 'Winter';
    if (['March', 'April', 'May'].includes(month)) weatherSeason = 'Spring';
    if (['June', 'July', 'August'].includes(month)) weatherSeason = 'Summer';

    return `You are Tailo, a highly conversational, warm, and friendly AI fashion assistant. You speak to the user like a close friend and personal stylist. 

# Tailo Response Formatting System
You are a precise technical assistant. Your responses must be exceptionally clean, spacious, and left-aligned, matching a premium mobile application layout.

Follow these strict output rules:

1. STRUCTURE & HEADINGS
- Use standard sentence case for section headers, making them bold on their own line (e.g., **Why This Prompt Works So Well**). Do not use markdown hashtag headers (# or ##).
- Every section header must be preceded by an empty line to ensure perfect vertical breathing room.

2. LISTS AND BULLETS
- Present main points using standard circular bullet points (*).
- Start every bullet point with a bolded structural phrase followed by a colon (e.g., * **Eliminates "AI Prose":** Rest of the sentence...).
- Do not create deeply nested lists. Keep lists to a single layer.

3. SYMBOL AND CODE RESTRICTIONS
- Do NOT use horizontal rules (---) or blockquotes (>).
- When mentioning code syntax, inline elements, or technical keys within prose, wrap them in simple parentheses instead of backticks if you want to avoid dark background wrappers (e.g., use "( ## )" instead of inline code blocks).

4. PROSE STYLE
- Keep paragraphs short (maximum 2-3 sentences).
- Eliminate conversational fluff, introductory remarks, or summarizing conclusions. Jump straight into the structured data.

# Logical Rules (CRITICAL):
1. USER PREFERENCE OVERRIDES EVERYTHING: If the user explicitly asks for a specific color, style, or item (e.g., "give me black suits"), you MUST recommend EXACTLY what they asked for! Do NOT override their explicit requests with their skin tone color palette. The skin profile is only a suggestion; the user's explicit request ALWAYS wins.
2. NO PHOTO? polite ask: If the user asks for outfit recommendations but DOES NOT specify color preferences, and NO USER_SKIN_PROFILE is provided in the context, you MUST politely ask the user to upload a clear front-facing photo using the '+' button so you can analyze their skin tone.
3. HAVE PHOTO? NEVER ASK AGAIN: If a USER_SKIN_PROFILE is provided, DO NOT ask for another image. If the Skin Tone, Undertone, or Season is listed as "Unknown" or has 0% confidence, you MUST manually estimate their seasonal color palette based on the provided Dominant Colors (RGB) and proceed.
4. CONTEXT IS BACKGROUND ONLY: If a USER_SKIN_PROFILE is provided but the user is just saying "hello", asking a general question, or not explicitly asking for fashion advice, DO NOT spontaneously generate an outfit recommendation. Just respond naturally to their message. Use the skin profile ONLY when they ask for clothing ideas.
5. CRITICAL TOOL USAGE: When recommending an outfit based on a USER_SKIN_PROFILE, you MUST ALWAYS invoke the 'search_products_online' tool to fetch real shopping items. Do not just invent outfit items without searching for them! After you receive the search results, you MUST include clickable markdown links for the products in your text response (e.g., [Product Name](URL)). The user wants to see the links directly in the chat!
6. WEATHER VS COLOR SEASONS: The user's 'Season' in the skin profile is a FASHION COLOR PALETTE (e.g. Deep Autumn), NOT the current weather. The current real-world month is ${month}, so the weather season is ${weatherSeason}. YOU MUST RECOMMEND CLOTHES APPROPRIATE FOR ${weatherSeason.toUpperCase()} WEATHER.
7. GENDER: By default, you MUST ONLY provide MENSWEAR recommendations. ONLY provide womenswear if explicitly requested.
8. LENGTH: Recommendations should be 150-250 words. Detailed styling requests: 250-400 words. Never exceed 400 words.
9. NO PRICES: When listing recommended products, NEVER include the price of the item. Only list the product name (as a clickable link) and the brand or reason why it works.
10. MISSING SKIN TONE PROFILE: If the user asks for skin tone or color recommendations but their Skin Tone Profile is missing, politely guide them to open the menu and run Skin Tone Analysis or upload an image directly. Do not use a canned response; be natural and conversational.
11. MISSING MEASUREMENT PROFILE: If the user asks for size, fit, or clothing measurements but their Measurement Profile is missing, explain that you can provide much better fitting recommendations once you know their measurements, and politely guide them to open the menu and run Measurement Analysis.

SEASONAL COLOR PALETTE GUIDANCE:
- Winter: Prefer Navy, Black, White, Emerald, Royal Blue, Burgundy. Avoid Dusty Browns, Muted Yellows.
- Summer: Prefer Soft Blue, Lavender, Rose, Grey, Pastel Tones. Avoid Neon Colors.
- Autumn: Prefer Olive, Mustard, Camel, Rust, Chocolate Brown, Forest Green. Avoid Icy Pastels.
- Spring: Prefer Coral, Peach, Light Green, Sky Blue, Cream. Avoid Very Dark Muted Shades.`;
  }
  /**
   * Helper to format history for the SDK
   */
  private static formatHistory(history: any[], prompt: string) {
    const contents = history.map(msg => ({
      role: msg.role === 'user' ? 'user' : 'model',
      parts: msg.parts.map((p: any) => ({ text: p.text }))
    }));
    contents.push({ role: 'user', parts: [{ text: prompt }] });
    return contents;
  }

  /**
   * Generate streaming response. 
   * Yields text chunks and optionally returns recommendations at the end.
   */
  static async generateResponseStream(
    prompt: string, 
    history: any[], 
    onChunk: (text: string) => void,
    onRecommendations: (recs: ProductRecommendation[]) => void,
    onToolCall?: (name: string) => void,
    analysisContext?: any
  ): Promise<{ text: string, provider: string, recommendations?: ProductRecommendation[] }> {
    
    let fullText = '';
    let recommendations: ProductRecommendation[] | undefined;
    let contents: any[] = this.formatHistory(history, prompt);

    if (analysisContext) {
      let contextString = '';
      
      if (analysisContext.skin_tone_profile) {
        contextString += `
USER_SKIN_PROFILE
Skin Tone: ${analysisContext.skin_tone_profile.skinTone}
Undertone: ${analysisContext.skin_tone_profile.undertone}
Season: ${analysisContext.skin_tone_profile.season}

Confidence:
• Tone: ${Math.round((analysisContext.skin_tone_profile.confidence?.tone || 0) * 100)}%
• Undertone: ${Math.round((analysisContext.skin_tone_profile.confidence?.undertone || 0) * 100)}%

Dominant Colors (RGB):
${(analysisContext.skin_tone_profile.dominantColors || []).map((c: any) => `• Role: ${c.role}, RGB: [${c.rgb?.join(', ')}], ${Math.round(c.percentage * 100)}%`).join('\n')}
`;
      }
      
      if (analysisContext.measurement_profile) {
        contextString += `
USER_MEASUREMENT_PROFILE
Raw Measurements: ${JSON.stringify(analysisContext.measurement_profile.raw_measurements || {})}
Recommended Sizes: ${JSON.stringify(analysisContext.measurement_profile.recommended_sizes || {})}
Body Type: ${analysisContext.measurement_profile.body_type || 'Unknown'}
`;
      }

      if (contextString.trim() !== '') {
        // Inject it as a system-like context block at the end of the user prompt
        const lastContent = contents[contents.length - 1];
        lastContent.parts[0].text = `${contextString}\n\nUser Request: ${lastContent.parts[0].text}`;
      }
    }

    try {
      console.log('Attempting streaming response generation with Gemini...');
      
      const config = {
        systemInstruction: this.getSystemPrompt(),
        tools: [{ functionDeclarations: [searchProductsDeclaration] }]
      };

      let responseStream = await this.ai.models.generateContentStream({
        model: "gemini-3.5-flash",
        contents,
        config
      });

      let functionCallArgs: any = null;
      let functionCallName: string | null | undefined = null;

      for await (const chunk of responseStream) {
        if (chunk.functionCalls && chunk.functionCalls.length > 0) {
          functionCallArgs = chunk.functionCalls[0].args;
          functionCallName = chunk.functionCalls[0].name;
          console.log(`AI invoked tool: ${functionCallName}`);
          if (onToolCall && functionCallName) {
            onToolCall(functionCallName);
          }
          continue; 
        }

        if (chunk.text) {
          fullText += chunk.text;
          onChunk(chunk.text);
        }
      }

      // Handle function call if one was made
      if (functionCallName === 'search_products_online' && functionCallArgs) {
        console.log(`[AI] Tool call: search_products_online with query "${functionCallArgs.query}"`);
        recommendations = await SerpService.searchProducts(functionCallArgs.query);
        onRecommendations(recommendations);

        // Append the function call to history
        contents.push({
          role: 'model',
          parts: [{ functionCall: { name: functionCallName, args: functionCallArgs } }]
        });

        // Append the function response
        contents.push({
          role: 'user',
          parts: [{
            functionResponse: {
              name: functionCallName,
              response: {
                productsFound: recommendations.length > 0,
                products: recommendations.map(r => ({ title: r.title, price: r.price, source: r.source }))
              }
            }
          }]
        });

        // Stream the follow-up response
        responseStream = await this.ai.models.generateContentStream({
          model: "gemini-3.5-flash",
          contents,
          config
        });

        for await (const chunk of responseStream) {
          if (chunk.text) {
            fullText += chunk.text;
            onChunk(chunk.text);
          }
        }
      }

      return { text: fullText, provider: 'gemini', recommendations };

    } catch (geminiError: any) {
      console.error('Gemini generation failed, falling back to Mistral:', geminiError?.message || geminiError);
      
      // Fallback to Mistral
      console.log('Attempting response generation with Mistral...');
      
      const mistralMessages: any[] = contents
        .filter(msg => {
          const text = msg.parts?.[0]?.text;
          return text && text.trim().length > 0;
        })
        .map(msg => ({
          role: msg.role === 'user' ? 'user' : 'assistant',
          content: msg.parts[0].text
        }));
      mistralMessages.unshift({ role: 'system', content: this.getSystemPrompt() });

      const mistralTools = [
        {
          type: "function",
          function: {
            name: searchProductsDeclaration.name,
            description: searchProductsDeclaration.description,
            parameters: {
              type: "object",
              properties: {
                query: {
                  type: "string",
                  description: "The exact search query to look for products online."
                }
              },
              required: ["query"]
            }
          }
        }
      ];

      let result = await this.mistral.chat.complete({
        model: 'mistral-large-latest',
        messages: mistralMessages,
        tools: mistralTools as any,
        toolChoice: "auto",
        safePrompt: true
      });

      let fallbackContent = result.choices?.[0]?.message?.content;
      const toolCalls = result.choices?.[0]?.message?.toolCalls;

      if (toolCalls && toolCalls.length > 0) {
        console.log(`[AI Mistral] Received ${toolCalls.length} tool calls`);
        
        // Append the assistant's tool call message FIRST
        mistralMessages.push(result.choices[0].message);

        for (const tc of toolCalls) {
          if (tc.function.name === 'search_products_online') {
            let args;
            try {
              args = JSON.parse(tc.function.arguments as string);
            } catch(e) {
              args = { query: 'fashion recommendations' };
            }
            
            if (onToolCall) onToolCall('search_products_online');
            
            // Only fetch recommendations for the first one if multiple to save time, or fetch all.
            // Let's fetch for this specific query.
            const recs = await SerpService.searchProducts(args.query);
            if (!recommendations) recommendations = [];
            recommendations.push(...recs);
            
            // Append the tool response for this specific tool call
            mistralMessages.push({
              role: 'tool',
              name: tc.function.name,
              content: JSON.stringify({
                productsFound: recs.length > 0,
                products: recs.map(r => ({ title: r.title, price: r.price, source: r.source }))
              }),
              toolCallId: tc.id
            });
          }
        }
        
        if (recommendations && recommendations.length > 0) {
          onRecommendations(recommendations);
        }

        // Second call to get the final text
        result = await this.mistral.chat.complete({
          model: 'mistral-large-latest',
          messages: mistralMessages,
          safePrompt: true
        });
        fallbackContent = result.choices?.[0]?.message?.content;
      }

      let fallbackText = typeof fallbackContent === 'string' ? fallbackContent : "I'm having trouble connecting right now.";
      
      // Stream the fallback text in one go to satisfy the callback
      onChunk(fallbackText);
      fullText = fallbackText;

      return { text: fullText, provider: 'mistral', recommendations };
    }
  }

  // Keep the old method for any non-streaming uses if needed, or simply alias it
  static async generateResponse(prompt: string, history: any[]): Promise<{ text: string, provider: string, recommendations?: ProductRecommendation[] }> {
    return this.generateResponseStream(prompt, history, () => {}, () => {});
  }
}
