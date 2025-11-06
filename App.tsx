
import React, { useState, useEffect, useCallback, FC, useMemo } from 'react';
import { AITool, AINewsArticle } from './types';
import { AI_CATEGORIES } from './constants';
import { fetchAITools, fetchAINews } from './services/geminiService';

// --- Helper Components (Defined outside main App component) ---

const LoadingSpinner: FC = () => (
  <div className="flex justify-center items-center p-8">
    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-accent"></div>
  </div>
);

interface ErrorDisplayProps {
  message: string;
  onRetry?: () => void;
}
const ErrorDisplay: FC<ErrorDisplayProps> = ({ message, onRetry }) => (
  <div className="bg-red-900/50 border border-red-700 text-red-200 px-4 py-3 rounded-lg relative my-4" role="alert">
    <strong className="font-bold">Error: </strong>
    <span className="block sm:inline">{message}</span>
    {onRetry && (
      <button onClick={onRetry} className="ml-4 bg-red-600 hover:bg-red-700 text-white font-bold py-1 px-3 rounded text-sm">
        Retry
      </button>
    )}
  </div>
);

interface ToolCardProps {
  tool: AITool;
}
const ToolCard: FC<ToolCardProps> = ({ tool }) => (
  <div className="bg-brand-secondary rounded-lg shadow-lg overflow-hidden transform hover:scale-105 transition-transform duration-300">
    <div className="p-6">
      <h3 className="text-xl font-bold text-brand-accent mb-2">{tool.name}</h3>
      <p className="text-brand-text-secondary mb-4 text-sm">{tool.description}</p>
      <a
        href={tool.url}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex items-center text-brand-accent hover:text-sky-300 font-semibold transition-colors"
      >
        Visit Website
        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 ml-2" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
        </svg>
      </a>
    </div>
  </div>
);

interface NewsCardProps {
  article: AINewsArticle;
}
const NewsCard: FC<NewsCardProps> = ({ article }) => (
  <div className="bg-brand-secondary/50 p-4 rounded-lg border border-brand-secondary hover:border-brand-accent transition-colors duration-300">
    <div className="flex justify-between items-start mb-2">
      <h4 className="font-bold text-brand-text text-md flex-1">{article.title}</h4>
      <span className="text-xs text-brand-text-secondary whitespace-nowrap ml-4">{article.date}</span>
    </div>
    <p className="text-sm text-brand-text-secondary mb-2">{article.summary}</p>
    <p className="text-xs text-brand-accent/70">Source: {article.source}</p>
  </div>
);

// --- Main App Component ---

const App: FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<string>(AI_CATEGORIES[0]);
  const [aiTools, setAiTools] = useState<AITool[]>([]);
  const [news, setNews] = useState<AINewsArticle[]>([]);
  const [isToolsLoading, setIsToolsLoading] = useState<boolean>(true);
  const [isNewsLoading, setIsNewsLoading] = useState<boolean>(true);
  const [toolsError, setToolsError] = useState<string | null>(null);
  const [newsError, setNewsError] = useState<string | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const memoizedCategories = useMemo(() => AI_CATEGORIES, []);

  const getAITools = useCallback(async (category: string) => {
    setIsToolsLoading(true);
    setToolsError(null);
    try {
      const fetchedTools = await fetchAITools(category);
      setAiTools(fetchedTools);
    } catch (error) {
      setToolsError(error instanceof Error ? error.message : 'An unknown error occurred.');
      setAiTools([]);
    } finally {
      setIsToolsLoading(false);
    }
  }, []);

  const getAINews = useCallback(async () => {
    setIsNewsLoading(true);
    setNewsError(null);
    try {
      const fetchedNews = await fetchAINews();
      setNews(fetchedNews);
    } catch (error) {
      setNewsError(error instanceof Error ? error.message : 'An unknown error occurred.');
      setNews([]);
    } finally {
      setIsNewsLoading(false);
    }
  }, []);

  useEffect(() => {
    getAINews();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (selectedCategory) {
      getAITools(selectedCategory);
    }
  }, [selectedCategory, getAITools]);

  const handleCategorySelect = (category: string) => {
    setSelectedCategory(category);
    setIsSidebarOpen(false);
  };

  const SidebarContent: FC<{onSelectCategory: (category: string) => void}> = ({onSelectCategory}) => (
     <nav className="p-4 space-y-2">
        <h2 className="text-lg font-semibold text-brand-text-secondary px-2 mb-4">Categories</h2>
        {memoizedCategories.map((category) => (
          <button
            key={category}
            onClick={() => onSelectCategory(category)}
            className={`w-full text-left px-4 py-2 rounded-md text-sm transition-colors duration-200 ${
              selectedCategory === category
                ? 'bg-brand-accent text-brand-primary font-bold'
                : 'text-brand-text-secondary hover:bg-brand-secondary hover:text-brand-text'
            }`}
          >
            {category}
          </button>
        ))}
      </nav>
  );

  return (
    <div className="min-h-screen bg-brand-primary font-sans">
      <header className="bg-brand-secondary/50 sticky top-0 z-20 backdrop-blur-sm border-b border-brand-secondary">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center justify-between h-16">
                 <div className="flex items-center">
                    <svg className="h-8 w-8 text-brand-accent" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <h1 className="text-2xl font-bold ml-3 text-brand-text">AI Compass</h1>
                 </div>
                 <div className="md:hidden">
                    <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="text-brand-text-secondary hover:text-brand-text">
                        <svg className="h-6 w-6" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16m-7 6h7" />
                        </svg>
                    </button>
                 </div>
            </div>
        </div>
      </header>

      {isSidebarOpen && (
        <div className="fixed inset-0 z-30 bg-black/50 md:hidden" onClick={() => setIsSidebarOpen(false)}>
          <div className="fixed top-0 left-0 h-full w-64 bg-brand-primary shadow-xl z-40" onClick={(e) => e.stopPropagation()}>
             <SidebarContent onSelectCategory={handleCategorySelect} />
          </div>
        </div>
      )}

      <div className="flex container mx-auto p-4 sm:p-6 lg:p-8">
        <aside className="hidden md:block w-64 lg:w-72 flex-shrink-0 pr-8">
          <div className="sticky top-24">
            <SidebarContent onSelectCategory={handleCategorySelect} />
          </div>
        </aside>

        <main className="flex-1 min-w-0">
          <section id="ai-tools" className="mb-12">
            <h2 className="text-3xl font-bold mb-1 text-brand-text">AI Tool Explorer</h2>
            <p className="text-brand-text-secondary mb-6">Discover the latest AI tools for <span className="text-brand-accent font-semibold">{selectedCategory}</span></p>

            {isToolsLoading ? (
              <LoadingSpinner />
            ) : toolsError ? (
              <ErrorDisplay message={toolsError} onRetry={() => getAITools(selectedCategory)} />
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                {aiTools.map((tool) => (
                  <ToolCard key={tool.name} tool={tool} />
                ))}
              </div>
            )}
          </section>

          <section id="ai-news">
             <div className="flex justify-between items-center mb-6">
                <div>
                    <h2 className="text-3xl font-bold text-brand-text">Latest AI News</h2>
                    <p className="text-brand-text-secondary mt-1">Your daily briefing from the world of AI</p>
                </div>
                <button 
                  onClick={getAINews} 
                  disabled={isNewsLoading}
                  className="bg-brand-secondary hover:bg-brand-accent hover:text-brand-primary disabled:opacity-50 disabled:cursor-not-allowed text-brand-text-secondary font-bold py-2 px-4 rounded-lg transition-colors duration-300 flex items-center"
                >
                   <svg xmlns="http://www.w3.org/2000/svg" className={`h-5 w-5 mr-2 ${isNewsLoading ? 'animate-spin' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                     <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h5M20 20v-5h-5M20 4h-5v5M4 20h5v-5" />
                   </svg>
                  Refresh
                </button>
             </div>
             
            {isNewsLoading ? (
              <LoadingSpinner />
            ) : newsError ? (
              <ErrorDisplay message={newsError} onRetry={getAINews} />
            ) : (
              <div className="space-y-4">
                {news.map((article) => (
                  <NewsCard key={article.title} article={article} />
                ))}
              </div>
            )}
          </section>
        </main>
      </div>
    </div>
  );
};

export default App;
