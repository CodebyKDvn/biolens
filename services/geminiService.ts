import { GoogleGenAI, Type } from "@google/genai";
import { PlantResult, DailyLog, PlantNews, DiseaseResult } from "../types";

// Helper to convert file to base64
export const fileToGenerativePart = async (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64String = reader.result as string;
      const base64Data = base64String.split(',')[1];
      resolve(base64Data);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

const getAI = () => {
    if (!process.env.API_KEY) throw new Error("API Key is missing");
    return new GoogleGenAI({ apiKey: process.env.API_KEY });
}

export const identifyPlant = async (base64Image: string): Promise<PlantResult> => {
  const ai = getAI();
  const prompt = `
    Bạn là BioLens AI. Nhận diện cây trong ảnh.
    Trả về JSON: tên tiếng Việt, tên khoa học, họ, mô tả, hướng dẫn chăm sóc, nơi sống, có độc không.
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: {
        parts: [{ inlineData: { mimeType: 'image/jpeg', data: base64Image } }, { text: prompt }]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            vietnameseName: { type: Type.STRING },
            scientificName: { type: Type.STRING },
            family: { type: Type.STRING },
            description: { type: Type.STRING },
            careInstructions: { type: Type.STRING },
            isToxic: { type: Type.BOOLEAN },
            habitat: { type: Type.STRING },
            confidence: { type: Type.NUMBER }
          },
          required: ["vietnameseName", "scientificName", "description", "careInstructions", "isToxic", "confidence", "family", "habitat"]
        }
      }
    });

    if (response.text) return JSON.parse(response.text) as PlantResult;
    throw new Error("No response text");
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw new Error("Không thể nhận diện. Vui lòng thử lại.");
  }
};

export const diagnosePlantDisease = async (base64Image: string): Promise<DiseaseResult> => {
    const ai = getAI();
    const prompt = `
      Bạn là Bác sĩ cây trồng AI (Plant Doctor). Hãy phân tích kỹ hình ảnh lá/thân cây này để tìm dấu hiệu bệnh, sâu hại hoặc thiếu hụt dinh dưỡng.
      Nếu cây khỏe mạnh, hãy đặt isHealthy = true.
      Nếu có bệnh, hãy cung cấp chi tiết nguyên nhân và cách chữa trị.
      Trả lời bằng tiếng Việt.
    `;
  
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: {
          parts: [{ inlineData: { mimeType: 'image/jpeg', data: base64Image } }, { text: prompt }]
        },
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              isHealthy: { type: Type.BOOLEAN, description: "True nếu cây khỏe mạnh, False nếu có bệnh" },
              diseaseName: { type: Type.STRING, description: "Tên bệnh hoặc 'Cây khỏe mạnh'" },
              confidence: { type: Type.NUMBER, description: "Độ tin cậy 0-100" },
              symptoms: { type: Type.STRING, description: "Mô tả triệu chứng nhìn thấy" },
              cause: { type: Type.STRING, description: "Nguyên nhân gây bệnh (nấm, vi khuẩn, côn trùng, môi trường)" },
              treatmentOrganic: { type: Type.STRING, description: "Cách xử lý tự nhiên/hữu cơ" },
              treatmentChemical: { type: Type.STRING, description: "Thuốc đặc trị hóa học (nếu cần)" },
              prevention: { type: Type.STRING, description: "Cách phòng ngừa tái phát" }
            },
            required: ["isHealthy", "diseaseName", "confidence", "symptoms", "cause", "treatmentOrganic", "treatmentChemical", "prevention"]
          }
        }
      });
  
      if (response.text) return JSON.parse(response.text) as DiseaseResult;
      throw new Error("No response text");
    } catch (error) {
      console.error("Gemini API Error:", error);
      throw new Error("Không thể chẩn đoán bệnh. Vui lòng thử ảnh rõ nét hơn.");
    }
  };

export const analyzePlantHealth = async (base64Image: string, plantName: string, previousContext?: string): Promise<Omit<DailyLog, 'id' | 'date' | 'image'>> => {
  const ai = getAI();
  const prompt = `
    Bạn đang theo dõi sức khỏe cho cây: ${plantName}.
    Đánh giá tình trạng sức khỏe qua ảnh.
    ${previousContext ? `So sánh với trước đây: ${previousContext}` : ''}
    Trả về JSON.
  `;

  const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: {
          parts: [{ inlineData: { mimeType: 'image/jpeg', data: base64Image } }, { text: prompt }]
      },
      config: {
          responseMimeType: "application/json",
          responseSchema: {
              type: Type.OBJECT,
              properties: {
                  healthStatus: { type: Type.STRING },
                  advice: { type: Type.STRING }
              }
          }
      }
  });

  if (response.text) return JSON.parse(response.text);
  throw new Error("Failed to analyze health");
};

export const getTrendingPlantNews = async (): Promise<PlantNews[]> => {
    const ai = getAI();
    try {
        const response = await ai.models.generateContent({
            model: "gemini-3-flash-preview",
            contents: "Tìm kiếm 4 tin tức thú vị mới nhất về cây cảnh, mẹo chăm sóc cây hoặc xu hướng nông nghiệp đô thị.",
            config: {
                tools: [{ googleSearch: {} }]
            }
        });
        
        const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
        const news: PlantNews[] = [];

        if (chunks) {
            chunks.forEach(chunk => {
                if (chunk.web?.uri && chunk.web?.title) {
                    news.push({
                        title: chunk.web.title,
                        url: chunk.web.uri,
                        source: new URL(chunk.web.uri).hostname
                    });
                }
            });
        }
        
        return Array.from(new Map(news.map(item => [item.url, item])).values()).slice(0, 4);

    } catch (e) {
        console.error("Search error", e);
        return [];
    }
}
