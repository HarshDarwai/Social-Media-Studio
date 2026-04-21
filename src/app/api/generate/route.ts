import { NextResponse } from 'next/server';
import OpenAI from 'openai';

// Initialize OpenAI API
const apiKey = process.env.OPENAI_API_KEY;
const openai = apiKey ? new OpenAI({ apiKey }) : null;

const systemPrompt = `You are a social media creative director for the education brand 'Cuemath'.
Your job is to take a rough user idea and turn it into polished copy and structure for a social media creative.
The user will provide a 'format' (post, story, or carousel) and their 'prompt'.

You MUST return your response as a valid JSON object matching this schema:
{
  "slides": [
    {
      "id": "slide-1",
      "text": "The copy that will appear on the slide. Keep it punchy.",
      "bgColor": "Must be one of: #FFC000 (Yellow), #111111 (Dark), #FFFFFF (White)",
      "bgImageUrl": "Optional. A generic unsplash image URL if you think an image fits, otherwise null. Use: https://images.unsplash.com/photo-[ID]?auto=format&fit=crop&w=800&q=80"
    }
  ]
}

Rules:
- For 'carousel': Generate 3 to 6 slides. Slide 1 must be a strong Hook. The middle slides must build the story. The final slide must be a Takeaway/Call-to-Action.
- For 'post' or 'story': Generate exactly 1 slide.
- Return ONLY the raw JSON string. Do NOT wrap it in markdown code blocks like \`\`\`json.`;

export async function POST(req: Request) {
  try {
    const { prompt, format } = await req.json();

    if (!prompt) {
      return NextResponse.json({ error: 'Prompt is required' }, { status: 400 });
    }

    if (!openai) {
      return NextResponse.json({ 
        error: 'OPENAI_API_KEY environment variable is not set. Please add it to your .env.local file.' 
      }, { status: 500 });
    }

    const fullPrompt = `Format requested: ${format}\nUser idea: ${prompt}`;

    // Generate content using OpenAI
    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini", // Using gpt-4o-mini for speed and cost-effectiveness, or gpt-3.5-turbo
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: fullPrompt }
      ],
      response_format: { type: "json_object" },
      temperature: 0.7,
    });

    const responseText = response.choices[0].message.content || "";
    
    let parsedData;
    try {
      parsedData = JSON.parse(responseText);
    } catch (parseError) {
      console.error('Failed to parse OpenAI response as JSON:', responseText);
      return NextResponse.json({ error: 'AI returned invalid formatting. Try again.' }, { status: 500 });
    }

    return NextResponse.json({ slides: parsedData.slides });
  } catch (error: any) {
    console.error('Error generating creative with OpenAI:', error);
    return NextResponse.json({ error: error.message || 'Failed to generate creative' }, { status: 500 });
  }
}
