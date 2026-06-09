import { config } from 'dotenv';
config();

import { AIProviderService } from './services/aiProvider.service';

async function test() {
  try {
    console.log('Testing AI Provider with skin tone context...');
    
    const analysisContext = {
      skinTone: "Olive",
      undertone: "Warm",
      season: "Autumn",
      confidence: { tone: 0.9, undertone: 0.85 },
      dominantColors: []
    };

    const res = await AIProviderService.generateResponseStream(
      'I have uploaded an image for you to analyze my skin tone and give me recommendations.',
      [],
      (text) => process.stdout.write(text),
      (recs) => console.log('\n\nRecommendations:', recs),
      (tool) => console.log('\n\nTool Call:', tool),
      analysisContext
    );

    console.log('\n\nFinal Response:', res.text);
    console.log('Final Recommendations array length:', res.recommendations?.length);

  } catch (err: any) {
    console.error('Failed test:', err.message, err.stack);
  }
}

test();
