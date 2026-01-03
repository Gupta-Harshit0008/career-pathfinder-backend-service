import { GoogleGenAI } from "@google/genai";
import 'dotenv/config';
import mammoth from 'mammoth';

// 1. Setup the Gemini Client
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY 
}); 

export const geminiControllerfunc = async (req, res) => {
  try {
    if (!req.file) return res.status(400).send('No resume file uploaded.');

    const file = req.file;
    const jobDescription = req.body.jobDescription || "Standard Role";
    const promptText = `
      Analyze this Resume against this Job: "${jobDescription}".
      1. Calculate a Match Score (0-100).
      2. Identify specifically missing Technical and Soft skills.
      3. Create a 4-week roadmap with free YouTube/Coursera search links.
      
      RETURN ONLY VALID JSON:
      {
        "match_score": number,
        "missing_skills": [],
        "roadmap": [{"week": 1, "task": "", "link": ""}]
      }
    `;

    // --- CASE A: WORD FILES (.docx) ---
    if (file.mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
      const result = await mammoth.extractRawText({ buffer: file.buffer });
      const resumeText = result.value;

      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: [{ role: "user", parts: [{ text: `Resume: ${resumeText}\n\n${promptText}` }] }],
        config: { responseMimeType: "application/json" }
      });
      return res.json(JSON.parse(response.text));
    }

    // --- CASE B: PDF & IMAGES (Native Multimodal) ---
    if (file.mimetype === 'application/pdf' || file.mimetype.startsWith('image/')) {
      const base64Data = file.buffer.toString('base64');
      
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: [
          { inlineData: { mimeType: file.mimetype, data: base64Data } },
          { text: promptText }
        ],
        config: { responseMimeType: "application/json" }
      });
      return res.json(JSON.parse(response.text));
    }

    return res.status(400).send('Unsupported file format. Please use PDF, DOCX, or Image.');

  } catch (error) {
    console.error("Analysis Error:", error);
    res.status(500).json({ error: 'Processing failed', detail: error.message });
  }
};