
import React, { useState, useEffect, useCallback, useRef } from 'react';
import Header from './components/Header';
import CategoryButton from './components/CategoryButton';
import StatusCard from './components/StatusCard';
import { Category, Status } from './types';
import { generateStatuses, generateStatusesFromImage } from './services/geminiService';

const CATEGORIES_WITH_ICONS = [
  { type: Category.MOTIVATION, icon: '🔥' },
  { type: Category.JOY, icon: '✨' },
  { type: Category.MORNING, icon: '☀️' },
  { type: Category.SUCCESS, icon: '🏆' },
  { type: Category.HUMOR, icon: '😂' },
  { type: Category.WISDOM, icon: '🧠' },
  { type: Category.EVENING, icon: '🌙' },
];

const App: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<Category | 'IMAGE'>(Category.MOTIVATION);
  const [statuses, setStatuses] = useState<Status[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<{ data: string; mimeType: string } | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchStatuses = useCallback(async (category: Category) => {
    setIsLoading(true);
    setError(null);
    setImagePreview(null);
    setImageFile(null);
    try {
      const data = await generateStatuses(category, 6);
      setStatuses(data);
    } catch (err) {
      setError("Xatolik yuz berdi. Iltimos, qaytadan urinib ko'ring.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  const fetchImageStatuses = async (base64: string, mime: string) => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await generateStatusesFromImage(base64, mime, 6);
      setStatuses(data);
    } catch (err) {
      setError("Rasm tahlilida xatolik yuz berdi.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (selectedCategory !== 'IMAGE') {
      fetchStatuses(selectedCategory as Category);
    }
  }, [fetchStatuses]);

  const handleCategoryChange = (category: Category) => {
    setSelectedCategory(category);
    fetchStatuses(category);
  };

  const handleRefresh = () => {
    if (selectedCategory === 'IMAGE' && imageFile) {
      fetchImageStatuses(imageFile.data, imageFile.mimeType);
    } else if (selectedCategory !== 'IMAGE') {
      fetchStatuses(selectedCategory as Category);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = (reader.result as string).split(',')[1];
        const preview = reader.result as string;
        setImagePreview(preview);
        setImageFile({ data: base64, mimeType: file.type });
        setSelectedCategory('IMAGE');
        fetchImageStatuses(base64, file.type);
      };
      reader.readAsDataURL(file);
    }
  };

  const triggerFileUpload = () => {
    fileInputRef.current?.click();
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col pb-20">
      <Header />

      <main className="flex-1 w-full max-w-5xl mx-auto px-4 py-8">
        <section className="text-center mb-12">
          <h2 className="text-4xl md:text-5xl font-black text-gray-900 mb-4 tracking-tight">
            Ijtimoiy tarmoqlar uchun <span className="gradient-text">eng zo'r</span> statuslar
          </h2>
          <p className="text-gray-500 text-lg max-w-2xl mx-auto leading-relaxed">
            AI yordamida matn yoki rasm asosida o'ziga xos statuslarni yarating. 
            Tanlang, nusxa oling va ulashing!
          </p>
        </section>

        <section className="mb-10 flex flex-col items-center gap-6">
          <div className="flex flex-wrap justify-center gap-3 overflow-x-auto pb-4 no-scrollbar">
            <button
              onClick={triggerFileUpload}
              className={`flex items-center gap-2 px-4 py-2 rounded-full border transition-all duration-200 ${
                selectedCategory === 'IMAGE'
                  ? 'bg-purple-600 border-purple-600 text-white shadow-md'
                  : 'bg-white border-dashed border-purple-300 text-purple-600 hover:bg-purple-50'
              }`}
            >
              <i className="fa-solid fa-image"></i>
              <span className="text-sm font-medium">Rasm orqali</span>
            </button>
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept="image/*" 
              onChange={handleImageUpload}
            />

            <div className="w-px h-8 bg-gray-200 mx-2 self-center hidden sm:block"></div>

            {CATEGORIES_WITH_ICONS.map((cat) => (
              <CategoryButton
                key={cat.type}
                category={cat.type}
                icon={cat.icon}
                isSelected={selectedCategory === cat.type}
                onClick={handleCategoryChange}
              />
            ))}
          </div>

          {imagePreview && selectedCategory === 'IMAGE' && (
            <div className="relative w-full max-w-xs aspect-video rounded-2xl overflow-hidden shadow-2xl border-4 border-white group">
              <img src={imagePreview} alt="Yuklangan rasm" className="w-full h-full object-cover" />
              <button 
                onClick={triggerFileUpload}
                className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white transition-opacity"
              >
                <i className="fa-solid fa-camera mr-2"></i> Rasmga almashtirish
              </button>
            </div>
          )}
        </section>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 p-4 rounded-xl mb-8 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <i className="fa-solid fa-circle-exclamation"></i>
              <span className="text-sm font-medium">{error}</span>
            </div>
            <button onClick={handleRefresh} className="text-xs font-bold uppercase underline">Qayta urinish</button>
          </div>
        )}

        <div className="relative min-h-[400px]">
          {isLoading && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 opacity-40 select-none">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="bg-white h-48 rounded-2xl border border-gray-100 animate-pulse"></div>
              ))}
            </div>
          )}

          {!isLoading && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {statuses.map((status, index) => (
                <StatusCard key={index} status={status} />
              ))}
            </div>
          )}

          {isLoading && (
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none z-10">
              <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mb-4"></div>
              <p className="text-indigo-600 font-semibold text-sm bg-white/80 px-4 py-2 rounded-full shadow-sm">
                {selectedCategory === 'IMAGE' ? "Rasm tahlil qilinmoqda..." : "Aqlli statuslar tayyorlanmoqda..."}
              </p>
            </div>
          )}

          {!isLoading && statuses.length === 0 && !error && (
            <div className="flex flex-col items-center justify-center py-20 text-gray-400">
              <i className="fa-solid fa-wand-magic-sparkles text-5xl mb-4 opacity-20"></i>
              <p>Mavzu tanlang yoki rasm yuklang!</p>
            </div>
          )}
        </div>

        {!isLoading && !error && statuses.length > 0 && (
          <div className="mt-12 text-center">
            <button
              onClick={handleRefresh}
              className="inline-flex items-center gap-2 bg-indigo-600 text-white px-8 py-4 rounded-2xl font-bold text-lg hover:bg-indigo-700 hover:scale-105 transition-all shadow-xl shadow-indigo-200 active:scale-95"
            >
              <i className="fa-solid fa-rotate"></i>
              Yana yaratish
            </button>
          </div>
        )}
      </main>

      <footer className="bg-white border-t border-gray-100 py-10 mt-10">
        <div className="max-w-5xl mx-auto px-4 text-center">
          <p className="text-gray-400 text-sm font-medium">© 2024 StatusGenerator Uz. Har qanday kayfiyat uchun aqlli yechim.</p>
          <div className="flex justify-center gap-6 mt-4">
            <i className="fa-brands fa-instagram text-gray-300 hover:text-indigo-500 cursor-pointer"></i>
            <i className="fa-brands fa-telegram text-gray-300 hover:text-indigo-500 cursor-pointer"></i>
            <i className="fa-brands fa-twitter text-gray-300 hover:text-indigo-500 cursor-pointer"></i>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
