import { GoogleGenAI } from "@google/genai";

let ai: GoogleGenAI | null = null;

const getAI = () => {
  if (!ai) {
    ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  }
  return ai;
};

export const analyzeThermodynamics = async (temperature: number) => {
  const client = getAI();
  const prompt = `
    Act as a chemical engineering expert. 
    Analyze the thermodynamic behavior of Carbon Dioxide (CO2) specifically at an isotherm of ${temperature} Kelvin.
    
    Please provide a concise analysis covering:
    1. The phase behavior across the pressure range of 1 bar to 600 bar at this temperature.
    2. Whether this temperature is subcritical, near-critical, or supercritical (Tc = 304.13 K).
    3. Practical industrial applications or significance of CO2 at this specific temperature.
    4. Explain the relationship between density and specific volume (1/density) at this temperature, specifically highlighting any rapid changes or phase transitions.
    
    Keep the response under 200 words and format it with clean Markdown. Use bullet points for clarity.
  `;

  try {
    const response = await client.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        temperature: 0.2, // Low temperature for factual scientific accuracy
      }
    });
    return response.text;
  } catch (error) {
    console.error("Error fetching Gemini analysis:", error);
    throw error;
  }
};