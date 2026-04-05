import React, { useState, useRef } from 'react';
import { GoogleGenAI } from "@google/genai";
import { Button } from './ui/Button';
import { Camera, ScanLine, Check, Loader2, X } from 'lucide-react';
import { cn, formatCurrency } from '../lib/utils';
import { Transaction } from '../types';

interface AIAssistantProps {
  onAddTransaction: (data: Partial<Transaction>) => void;
  onClose: () => void;
}

export const AIAssistant: React.FC<AIAssistantProps> = ({ onAddTransaction, onClose }) => {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [uploadedImage, setUploadedImage] = useState<string | null>(null);
  const [analysisResult, setAnalysisResult] = useState<any>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setUploadedImage(reader.result as string);
        setAnalysisResult(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const analyzeReceipt = async () => {
    if (!uploadedImage) return;
    setIsAnalyzing(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const base64Data = uploadedImage.split(',')[1];
      
      const response = await ai.models.generateContent({
        model: "gemini-3.1-pro-preview",
        contents: {
          parts: [
            { inlineData: { data: base64Data, mimeType: "image/jpeg" } },
            { text: "Analyze this receipt and extract the following information in JSON format: { \"amount\": number, \"category\": string (one of: food, transport, utilities, entertainment, shopping, health, other), \"date\": \"YYYY-MM-DD\", \"merchant\": string, \"note\": string }. Only return the JSON." }
          ]
        },
        config: { responseMimeType: "application/json" }
      });

      const result = JSON.parse(response.text || '{}');
      setAnalysisResult(result);
    } catch (error) {
      console.error("Analysis failed:", error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const applyAnalysis = () => {
    if (analysisResult) {
      onAddTransaction({
        amount: analysisResult.amount,
        category: analysisResult.category,
        date: analysisResult.date,
        note: `${analysisResult.merchant}: ${analysisResult.note}`,
        type: 'expense'
      });
      setUploadedImage(null);
      setAnalysisResult(null);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-orange-600 rounded-lg flex items-center justify-center text-white">
              <ScanLine size={18} />
            </div>
            <h2 className="text-lg font-bold text-slate-900">小票智能识别</h2>
          </div>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-slate-200 rounded-full transition-colors text-slate-400 hover:text-slate-600"
          >
            <X size={20} />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div 
            className="flex flex-col items-center justify-center border-2 border-dashed border-slate-200 rounded-2xl p-8 bg-slate-50/50 hover:bg-slate-50 transition-colors cursor-pointer" 
            onClick={() => fileInputRef.current?.click()}
          >
            <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={handleImageUpload} />
            {uploadedImage ? (
              <img src={uploadedImage} alt="Uploaded" className="max-h-64 rounded-xl shadow-md" />
            ) : (
              <div className="flex flex-col items-center gap-3 text-slate-400">
                <div className="w-16 h-16 bg-white rounded-full shadow-sm flex items-center justify-center">
                  <Camera size={32} strokeWidth={1.5} className="text-orange-500" />
                </div>
                <div className="text-center">
                  <p className="text-sm font-semibold text-slate-700">点击上传或拍摄小票</p>
                  <p className="text-xs text-slate-400 mt-1">支持 JPG, PNG 格式</p>
                </div>
              </div>
            )}
          </div>

          {uploadedImage && !analysisResult && (
            <Button className="w-full h-12 gap-2 text-base shadow-lg shadow-orange-200" onClick={analyzeReceipt} disabled={isAnalyzing}>
              {isAnalyzing ? <Loader2 className="animate-spin" /> : <ScanLine size={18} />}
              {isAnalyzing ? '正在识别...' : '开始智能识别'}
            </Button>
          )}

          {analysisResult && (
            <div className="space-y-4 animate-in fade-in slide-in-from-bottom-4">
              <div className="bg-orange-50/50 border border-orange-100 rounded-2xl p-5 space-y-4">
                <div className="flex justify-between items-center">
                  <span className="text-xs text-orange-600 font-bold uppercase tracking-wider">识别结果</span>
                  <span className="px-2 py-0.5 bg-orange-100 text-orange-700 rounded text-[10px] font-bold">Gemini 3.1 Pro</span>
                </div>
                <div className="grid grid-cols-2 gap-y-4 gap-x-6">
                  <div>
                    <p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest mb-1">金额</p>
                    <p className="text-xl font-black text-slate-900">{formatCurrency(analysisResult.amount)}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest mb-1">分类</p>
                    <p className="text-xl font-black text-slate-900 capitalize">{analysisResult.category}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest mb-1">日期</p>
                    <p className="text-sm font-bold text-slate-700">{analysisResult.date}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest mb-1">商户</p>
                    <p className="text-sm font-bold text-slate-700 truncate">{analysisResult.merchant}</p>
                  </div>
                </div>
              </div>
              <Button className="w-full h-12 gap-2 bg-emerald-600 hover:bg-emerald-700 text-base shadow-lg shadow-emerald-200" onClick={applyAnalysis}>
                <Check size={20} />
                确认并入账
              </Button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
