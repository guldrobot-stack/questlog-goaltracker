
import React, { useRef } from 'react';
import { Upload, FileJson, AlertCircle, ScrollText } from 'lucide-react';
import { AppData } from '../types';

interface FileUploaderProps {
  onUpload: (data: AppData) => void;
}

const FileUploader: React.FC<FileUploaderProps> = ({ onUpload }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = React.useState<string | null>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const json = JSON.parse(e.target?.result as string);
        if (!json.goals || !Array.isArray(json.goals)) {
          throw new Error("Invalid format. Quests must be in an array.");
        }
        onUpload(json as AppData);
        setError(null);
      } catch (err) {
        setError("QUEST DECRYPTION FAILED. CHECK FORMAT.");
        console.error(err);
      }
    };
    reader.readAsText(file);
  };

  return (
    <div 
      className="pixel-border p-10 flex flex-col items-center justify-center cursor-pointer group hover:bg-white/5 transition-all"
      onClick={() => fileInputRef.current?.click()}
    >
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept=".json"
        className="hidden"
      />
      
      <div className="w-20 h-20 bg-blue-600/10 pixel-border flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
        <ScrollText className="text-blue-400 w-10 h-10" />
      </div>
      
      <h3 className="font-pixel text-lg mb-4 text-white">LOAD QUEST LOG</h3>
      <p className="font-pixel text-[8px] text-slate-500 text-center max-w-xs mb-8 tracking-widest leading-loose">
        INSERT .JSON DISK TO INITIALIZE YOUR CAMPAIGN OBJECTIVES
      </p>
      
      <div className="pixel-button bg-slate-800 text-slate-300 font-pixel text-[10px] px-6 py-3 flex items-center gap-3">
        <Upload size={16} /> [ SELECT FILE ]
      </div>

      {error && (
        <div className="mt-8 flex items-center gap-3 text-red-400 bg-red-400/10 p-4 border-2 border-red-500/30 font-pixel text-[10px] animate-bounce">
          <AlertCircle size={16} />
          {error}
        </div>
      )}
      
      <div className="mt-10 p-6 bg-black/50 border-2 border-slate-800 w-full font-mono text-[10px] text-slate-500">
        <p className="font-pixel text-[8px] text-blue-500 mb-3">DISK SCHEMATIC:</p>
        <pre className="overflow-x-auto">
{`{
  "goals": [
    {
      "id": "1",
      "category": "Health",
      "title": "Stamina Boost",
      "target": 10000,
      "unit": "steps",
      "frequency": "daily"
    }
  ]
}`}
        </pre>
      </div>
    </div>
  );
};

export default FileUploader;
