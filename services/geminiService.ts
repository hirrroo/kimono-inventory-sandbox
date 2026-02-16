import { GoogleGenAI, Type } from "@google/genai";
import { Product, SalesSlip, AIAnalysisResult } from '../types';

const getAiClient = () => {
  const apiKey = import.meta.env.VITE_API_KEY;
  if (!apiKey) {
    console.warn("VITE_API_KEY is not set. AI features will use mock responses.");
    return null;
  }
  return new GoogleGenAI({ apiKey });
};

export const analyzeInventory = async (
  products: Product[],
  salesHistory: SalesSlip[]
): Promise<AIAnalysisResult> => {
  const ai = getAiClient();

  // Fallback mock data if API key is missing
  if (!ai) {
    return {
      suggestedReorderPoints: products.slice(0, 2).map(p => ({
        productId: p.id,
        suggestedLevel: p.minStockLevel + 2,
        reason: "APIキー未設定のため、ダミーの提案を表示しています。"
      })),
      marketTrendSummary: "APIキーが設定されていないため、AI分析を実行できません。",
      alertItems: []
    };
  }

  const productSummary = products.map(p => ({
    id: p.id,
    name: p.name,
    currentStock: p.quantity,
    currentReorderPoint: p.minStockLevel,
    price: p.retailPrice
  }));

  // Calculate sales velocity (mock calculation for context)
  const recentSales = salesHistory.slice(-20); // Last 20 slips
  const salesVelocity: Record<string, number> = {};
  recentSales.forEach(slip => {
    slip.items.forEach(item => {
      salesVelocity[item.productId] = (salesVelocity[item.productId] || 0) + item.quantity;
    });
  });

  const prompt = `
    あなたは和装（着物）卸売業の熟練した在庫管理マネージャーです。
    以下の現在の在庫データと直近の売上データ（販売数）をもとに、発注点（最低在庫数）の見直しと、全体的なトレンド分析を行ってください。

    在庫データ: ${JSON.stringify(productSummary)}
    直近販売数集計: ${JSON.stringify(salesVelocity)}

    以下のJSON形式で出力してください:
    {
      "suggestedReorderPoints": [
        { "productId": "ID", "suggestedLevel": 5, "reason": "理由" }
      ],
      "marketTrendSummary": "全体の分析サマリー（200文字以内）",
      "alertItems": ["緊急発注が必要な商品IDのリスト"]
    }
    
    ルール:
    - 売れ行きが良い商品は発注点を上げる提案をしてください。
    - 在庫が過剰な商品は発注点を下げる提案をしてください。
    - 日本語で出力してください。
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            suggestedReorderPoints: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  productId: { type: Type.STRING },
                  suggestedLevel: { type: Type.NUMBER },
                  reason: { type: Type.STRING }
                }
              }
            },
            marketTrendSummary: { type: Type.STRING },
            alertItems: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          }
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    
    return JSON.parse(text) as AIAnalysisResult;
  } catch (error) {
    console.error("AI Analysis Failed:", error);
    return {
      suggestedReorderPoints: [],
      marketTrendSummary: "AI分析中にエラーが発生しました。後ほど再試行してください。",
      alertItems: []
    };
  }
};
