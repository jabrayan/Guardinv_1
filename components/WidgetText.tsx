
import React, { useState } from 'react';
import { TextConfig } from '../types';
import { Edit3, Save, X } from 'lucide-react';

interface WidgetTextProps {
  config: TextConfig;
  isEditing?: boolean;
  onSave?: (newConfig: TextConfig) => void;
}

const WidgetText: React.FC<WidgetTextProps> = ({ config, isEditing, onSave }) => {
  const [editContent, setEditContent] = useState(config.content);
  const [editTitle, setEditTitle] = useState(config.title || '');
  const [showEditor, setShowEditor] = useState(false);

  const handleSave = () => {
    if (onSave) {
      onSave({ ...config, content: editContent, title: editTitle });
    }
    setShowEditor(false);
  };

  if (showEditor) {
    return (
      <div className="h-full flex flex-col bg-slate-900 p-4 rounded-xl border border-slate-700">
        <input 
          type="text" 
          placeholder="Título (Opcional)" 
          className="bg-slate-800 border border-slate-700 rounded px-3 py-2 text-white text-sm mb-2 outline-none focus:border-blue-500"
          value={editTitle}
          onChange={e => setEditTitle(e.target.value)}
        />
        <textarea 
          className="flex-1 bg-slate-800 border border-slate-700 rounded px-3 py-2 text-white text-sm font-mono resize-none outline-none focus:border-blue-500"
          value={editContent}
          onChange={e => setEditContent(e.target.value)}
          placeholder="# Markdown Supported..."
        />
        <div className="flex justify-end gap-2 mt-2">
          <button onClick={() => setShowEditor(false)} className="p-2 text-slate-400 hover:text-white"><X size={16}/></button>
          <button onClick={handleSave} className="p-2 bg-blue-600 text-white rounded hover:bg-blue-500"><Save size={16}/></button>
        </div>
      </div>
    );
  }

  return (
    <div className={`h-full flex flex-col rounded-xl relative group ${config.transparent ? '' : 'glass-card p-6'}`}>
      {isEditing && (
        <button 
          onClick={() => setShowEditor(true)}
          className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 p-2 bg-slate-800 text-slate-300 rounded hover:bg-slate-700 transition-all z-10"
        >
          <Edit3 size={14}/>
        </button>
      )}
      
      {config.title && (
        <h3 className="text-white font-bold text-lg mb-3 border-b border-slate-700/50 pb-2">
          {config.title}
        </h3>
      )}
      
      <div className="prose prose-invert prose-sm max-w-none flex-1 overflow-y-auto custom-scrollbar">
        {/* Simple Markdown-like rendering for demo */}
        {config.content.split('\n').map((line, i) => {
          if (line.startsWith('# ')) return <h1 key={i} className="text-2xl font-bold text-white mb-2">{line.replace('# ', '')}</h1>;
          if (line.startsWith('## ')) return <h2 key={i} className="text-xl font-bold text-blue-300 mb-2 mt-3">{line.replace('## ', '')}</h2>;
          if (line.startsWith('- ')) return <li key={i} className="ml-4 text-slate-300">{line.replace('- ', '')}</li>;
          return <p key={i} className="text-slate-400 mb-1">{line}</p>;
        })}
      </div>
    </div>
  );
};

export default WidgetText;
