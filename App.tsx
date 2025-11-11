import React, { useState, useCallback, useMemo } from 'react';
import { generateTitles, generateContent, analyzeAdvertorialValue, refineContent } from './services/geminiService';
import Loader from './components/Loader';
import SparklesIcon from './components/icons/SparklesIcon';
import ArticleIcon from './components/icons/ArticleIcon';
import AnalyticsIcon from './components/icons/AnalyticsIcon';
import ClipboardIcon from './components/icons/ClipboardIcon';


// This tells TypeScript that 'marked' is available globally, loaded from the CDN
declare const marked: {
  parse(markdown: string): string;
};

const App: React.FC = () => {
  const [websiteUrl, setWebsiteUrl] = useState<string>('');
  const [productCategory, setProductCategory] = useState<string>('');
  const [wordCount, setWordCount] = useState<string>('1000');
  const [suggestedTitles, setSuggestedTitles] = useState<string[]>([]);
  const [selectedTitle, setSelectedTitle] = useState<string | null>(null);
  const [generatedContent, setGeneratedContent] = useState<string>('');
  const [analysisResult, setAnalysisResult] = useState<string>('');
  const [isLoadingTitles, setIsLoadingTitles] = useState<boolean>(false);
  const [isLoadingContent, setIsLoadingContent] = useState<boolean>(false);
  const [isLoadingAnalysis, setIsLoadingAnalysis] = useState<boolean>(false);
  const [isLoadingRefinement, setIsLoadingRefinement] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedTheme, setSelectedTheme] = useState<string>('engaging');
  const [formality, setFormality] = useState<string>('semi-formal');
  const [isCopied, setIsCopied] = useState<boolean>(false);

  const themeOptions: { [key: string]: string } = {
    professional: 'حرفه‌ای',
    engaging: 'جذاب و درگیرکننده',
    minimalist: 'ساده و مینیمال',
  };
  
  const handleGenerateTitles = useCallback(async () => {
    if (!websiteUrl || !productCategory) {
      setError('لطفاً آدرس وبسایت و دسته بندی محصول را وارد کنید.');
      return;
    }
    setError(null);
    setIsLoadingTitles(true);
    setSuggestedTitles([]);
    setSelectedTitle(null);
    setGeneratedContent('');
    setAnalysisResult('');

    try {
      const titles = await generateTitles(websiteUrl, productCategory);
      setSuggestedTitles(titles);
    } catch (err) {
      setError('خطا در تولید عناوین. لطفاً دوباره تلاش کنید.');
      console.error(err);
    } finally {
      setIsLoadingTitles(false);
    }
  }, [websiteUrl, productCategory]);

  const handleAnalyzeWebsite = useCallback(async () => {
    if (!websiteUrl || !productCategory) {
      setError('لطفاً آدرس وبسایت و دسته بندی محصول را برای تحلیل وارد کنید.');
      return;
    }
    setError(null);
    setIsLoadingAnalysis(true);
    setAnalysisResult('');
    setSuggestedTitles([]);
    setGeneratedContent('');
    setSelectedTitle(null);

    try {
      const result = await analyzeAdvertorialValue(websiteUrl, productCategory);
      setAnalysisResult(result);
    } catch (err) {
      setError('خطا در تحلیل وبسایت. لطفاً دوباره تلاش کنید.');
      console.error(err);
    } finally {
      setIsLoadingAnalysis(false);
    }
  }, [websiteUrl, productCategory]);


  const handleGenerateContent = useCallback(async (title: string) => {
    setSelectedTitle(title);
    if (!websiteUrl || !productCategory) {
      setError('اطلاعات اولیه (وبسایت و دسته بندی) یافت نشد.');
      return;
    }
    setError(null);
    setIsLoadingContent(true);
    setGeneratedContent('');

    try {
      const content = await generateContent(title, websiteUrl, productCategory, selectedTheme, wordCount, formality);
      setGeneratedContent(content);
    } catch (err) {
      setError('خطا در تولید محتوا. لطفاً دوباره تلاش کنید.');
      console.error(err);
    } finally {
      setIsLoadingContent(false);
    }
  }, [websiteUrl, productCategory, selectedTheme, wordCount, formality]);

  const handleRefineContent = useCallback(async () => {
    if (!generatedContent) {
      setError('محتوایی برای بازنویسی وجود ندارد.');
      return;
    }
    setError(null);
    setIsLoadingRefinement(true);

    try {
      const refined = await refineContent(generatedContent, formality);
      setGeneratedContent(refined);
    } catch (err) {
       setError('خطا در بازنویسی محتوا. لطفاً دوباره تلاش کنید.');
      console.error(err);
    } finally {
      setIsLoadingRefinement(false);
    }
  }, [generatedContent, formality]);

  const handleCopyContent = useCallback(() => {
    if (!generatedContent) return;
    navigator.clipboard.writeText(generatedContent).then(() => {
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2500); // Reset after 2.5 seconds
    }).catch(err => {
      console.error('Failed to copy content: ', err);
      setError('خطا در کپی کردن متن.');
    });
  }, [generatedContent]);

  const parsedAnalysis = useMemo(() => {
    if (!analysisResult) return null;
    try {
      return `<div dir="rtl">${marked.parse(analysisResult)}</div>`;
    } catch (e) {
      console.error("Error parsing markdown:", e);
      return `<div dir="rtl" class="text-red-400">خطا در پردازش محتوای Markdown.</div>`;
    }
  }, [analysisResult]);
  

  return (
    <div className="min-h-screen bg-gray-900 text-gray-200 font-sans flex flex-col items-center p-4 sm:p-6 lg:p-8">
      <div className="w-full max-w-4xl mx-auto">
        <header className="text-center mb-10">
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-purple-400 to-pink-600">
            لپتاپیفای
          </h1>
          <p className="mt-4 text-lg text-gray-400">
            دستیار هوشمند تولید محتوای رپورتاژ
          </p>
        </header>

        <main className="space-y-12">
          {/* Step 1: Input Form */}
          <section className="bg-gray-800/50 rounded-2xl p-6 sm:p-8 border border-gray-700 shadow-lg backdrop-blur-sm">
            <h2 className="text-2xl font-bold mb-6 text-center text-purple-300 flex items-center justify-center gap-2">
              <span className="text-3xl">۱</span> اطلاعات را وارد کنید
            </h2>
            <div className="space-y-6">
              <input
                type="url"
                dir="ltr"
                value={websiteUrl}
                onChange={(e) => setWebsiteUrl(e.target.value)}
                placeholder="https://example.com"
                className="w-full bg-gray-900/70 border border-gray-600 rounded-lg px-4 py-3 text-lg text-center focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-300"
              />
              <input
                type="text"
                dir="rtl"
                value={productCategory}
                onChange={(e) => setProductCategory(e.target.value)}
                placeholder="آدرس یا عنوان دسته محصول"
                className="w-full bg-gray-900/70 border border-gray-600 rounded-lg px-4 py-3 text-lg text-center focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-300"
              />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <select
                  value={selectedTheme}
                  onChange={(e) => setSelectedTheme(e.target.value)}
                  className="w-full bg-gray-900/70 border border-gray-600 rounded-lg px-4 py-3 text-lg text-center focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-300 appearance-none"
                  dir="rtl"
                >
                  {Object.entries(themeOptions).map(([value, label]) => (
                    <option key={value} value={value} className="bg-gray-800 text-white">
                      سبک: {label}
                    </option>
                  ))}
                </select>
                <select
                  value={formality}
                  onChange={(e) => setFormality(e.target.value)}
                  className="w-full bg-gray-900/70 border border-gray-600 rounded-lg px-4 py-3 text-lg text-center focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-300 appearance-none"
                  dir="rtl"
                >
                    <option value="semi-formal" className="bg-gray-800 text-white">لحن: نیمه رسمی</option>
                    <option value="formal" className="bg-gray-800 text-white">لحن: رسمی</option>
                </select>
                <input
                  type="number"
                  dir="rtl"
                  value={wordCount}
                  onChange={(e) => setWordCount(e.target.value)}
                  placeholder="تعداد کلمات"
                  className="w-full bg-gray-900/70 border border-gray-600 rounded-lg px-4 py-3 text-lg text-center focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-300"
                />
              </div>
              <div className="pt-2 grid grid-cols-1 md:grid-cols-2 gap-4">
                <button
                    onClick={handleAnalyzeWebsite}
                    disabled={isLoadingTitles || isLoadingContent || isLoadingAnalysis || isLoadingRefinement}
                    className="w-full flex items-center justify-center gap-3 bg-gradient-to-r from-blue-600 to-teal-500 text-white font-bold py-4 px-6 rounded-lg text-xl hover:opacity-90 transition-opacity duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {isLoadingAnalysis ? (
                    <>
                        <Loader />
                        <span>در حال تحلیل...</span>
                    </>
                    ) : (
                    <>
                        <AnalyticsIcon />
                        <span>تحلیل ارزش رپورتاژ</span>
                    </>
                    )}
                </button>
                <button
                    onClick={handleGenerateTitles}
                    disabled={isLoadingTitles || isLoadingContent || isLoadingAnalysis || isLoadingRefinement}
                    className="w-full flex items-center justify-center gap-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white font-bold py-4 px-6 rounded-lg text-xl hover:opacity-90 transition-opacity duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {isLoadingTitles ? (
                    <>
                        <Loader />
                        <span>در حال تولید عناوین...</span>
                    </>
                    ) : (
                    <>
                        <SparklesIcon />
                        <span>تولید ۱۰ عنوان</span>
                    </>
                    )}
                </button>
              </div>
            </div>
          </section>

          {error && <div className="text-center text-red-400 bg-red-900/30 p-4 rounded-lg">{error}</div>}

          {/* Analysis Result */}
          {isLoadingAnalysis && (
            <div className="flex flex-col items-center justify-center text-center p-8 bg-gray-800/50 rounded-2xl border border-gray-700">
              <Loader />
              <p className="mt-4 text-lg font-semibold text-blue-300">
                در حال تحلیل وبسایت با هوش مصنوعی...
              </p>
              <p className="text-gray-400">این فرآیند کیفیت، ارتباط و اعتبار سایت را بررسی می‌کند.</p>
            </div>
          )}

          {analysisResult && (
            <section className="bg-gray-800/50 rounded-2xl p-6 sm:p-8 border border-gray-700 shadow-lg">
              <h2 className="text-2xl font-bold mb-6 text-center text-blue-300 flex items-center justify-center gap-2">
                <AnalyticsIcon /> نتیجه تحلیل ارزش رپورتاژ
              </h2>
              <div
                className="prose prose-invert max-w-none prose-p:text-justify prose-headings:text-blue-300 prose-a:text-teal-400 hover:prose-a:text-teal-300"
                dangerouslySetInnerHTML={{ __html: parsedAnalysis || '' }}
              />
            </section>
          )}
          
          {/* Step 2: Title Suggestions */}
          {suggestedTitles.length > 0 && (
            <section className="bg-gray-800/50 rounded-2xl p-6 sm:p-8 border border-gray-700 shadow-lg">
              <h2 className="text-2xl font-bold mb-6 text-center text-pink-300 flex items-center justify-center gap-2">
                <span className="text-3xl">۲</span> یک عنوان را انتخاب کنید
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-right" dir="rtl">
                {suggestedTitles.map((title, index) => (
                  <button
                    key={index}
                    onClick={() => handleGenerateContent(title)}
                    disabled={isLoadingContent || isLoadingRefinement}
                    className="p-4 bg-gray-900/70 border border-gray-700 rounded-lg text-lg hover:bg-purple-900/50 hover:border-purple-500 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed text-gray-200 text-center"
                  >
                    {title}
                  </button>
                ))}
              </div>
            </section>
          )}

          {/* Step 3: Generated Content */}
          {isLoadingContent && (
            <div className="flex flex-col items-center justify-center text-center p-8 bg-gray-800/50 rounded-2xl border border-gray-700">
              <Loader />
              <p className="mt-4 text-lg font-semibold text-purple-300">
                در حال تولید محتوای {wordCount} کلمه‌ای با هوش مصنوعی پیشرفته...
              </p>
              <p className="text-gray-400">این فرآیند ممکن است کمی طول بکشد.</p>
            </div>
          )}

          {generatedContent && (
            <section className="bg-gray-800/50 rounded-2xl p-6 sm:p-8 border border-gray-700 shadow-lg">
              <div className="flex justify-between items-center mb-6 flex-wrap gap-4">
                  <h2 className="text-2xl font-bold text-purple-300 flex items-center gap-2">
                      <ArticleIcon />
                      محتوای تولید شده برای: "{selectedTitle}"
                  </h2>
                  <button
                      onClick={handleCopyContent}
                      disabled={isCopied}
                      className={`flex items-center justify-center gap-2 font-semibold py-2 px-4 rounded-lg transition-all duration-300 ${
                          isCopied
                              ? 'bg-green-600 text-white'
                              : 'bg-gray-700 hover:bg-gray-600 text-gray-300'
                      }`}
                  >
                      <ClipboardIcon />
                      <span>{isCopied ? 'کپی شد!' : 'کپی کردن محتوا'}</span>
                  </button>
              </div>
              <textarea
                dir="rtl"
                value={generatedContent}
                onChange={(e) => setGeneratedContent(e.target.value)}
                className="w-full h-96 bg-gray-900/70 border border-gray-600 rounded-lg p-4 text-lg leading-relaxed focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-all duration-300"
                placeholder="محتوای خود را اینجا ویرایش کنید..."
              />
              <div className="mt-6 text-center">
                 <button
                    onClick={handleRefineContent}
                    disabled={isLoadingContent || isLoadingRefinement || isLoadingTitles}
                    className="w-full md:w-auto flex items-center justify-center gap-3 bg-gradient-to-r from-green-500 to-cyan-500 text-white font-bold py-3 px-8 rounded-lg text-lg hover:opacity-90 transition-opacity duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {isLoadingRefinement ? (
                    <>
                        <Loader />
                        <span>در حال بازنویسی...</span>
                    </>
                    ) : (
                    <>
                        <SparklesIcon />
                        <span>بازنویسی و بهبود با هوش مصنوعی</span>
                    </>
                    )}
                </button>
              </div>
            </section>
          )}
        </main>
      </div>
    </div>
  );
};

export default App;