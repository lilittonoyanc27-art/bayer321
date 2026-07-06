import { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  BookOpen,
  Award,
  Volume2,
  VolumeX,
  Languages,
  RotateCcw,
  CheckCircle2,
  XCircle,
  ArrowRight,
  ChevronRight,
  Search,
  Gamepad2,
  Check,
  Trophy,
  Play,
  Sparkles,
  HelpCircle,
  Info,
  Sliders,
  Frown,
  BrainCircuit,
  Store,
  Briefcase,
  Coins,
  Shirt,
  LockOpen,
  Timer,
  LogIn,
  Footprints,
  Hand,
  Wind,
  Glasses,
  Clock,
  ShoppingCart,
  Tag,
  Lock,
  LogOut,
  ChevronDown
} from 'lucide-react';
import {
  storySentences,
  vocabularyList,
  quizQuestions,
  Sentence,
  VocabularyWord,
  QuizQuestion
} from './data';

// Map icon names to Lucide icon components dynamically and safely
const iconMap: Record<string, any> = {
  Store,
  Briefcase,
  Coins,
  Shirt,
  LockOpen,
  Timer,
  LogIn,
  Footprints,
  Hand,
  Wind,
  Glasses,
  Clock,
  ShoppingCart,
  Tag,
  Lock,
  LogOut,
  Sparkles
};

export default function App() {
  // Navigation & General State
  const [activeTab, setActiveTab] = useState<'reading' | 'vocabulary' | 'quiz'>('reading');
  const [speechRate, setSpeechRate] = useState<number>(1.0);
  const [speechEnabled, setSpeechEnabled] = useState<boolean>(true);
  const [hasVoiceSupport, setHasVoiceSupport] = useState<boolean>(false);
  
  // Reading Mode States
  const [selectedSentenceId, setSelectedSentenceId] = useState<number | null>(1);
  const [hoveredWord, setHoveredWord] = useState<string | null>(null);
  const [showArmenianInLine, setShowArmenianInLine] = useState<boolean>(false);

  // Vocabulary Mode States
  const [vocabSearch, setVocabSearch] = useState<string>('');
  const [vocabFilter, setVocabFilter] = useState<'all' | 'noun' | 'verb'>('all');
  const [selectedVocabWord, setSelectedVocabWord] = useState<VocabularyWord | null>(vocabularyList[0]);
  
  // Matching Game States
  const [gameActive, setGameActive] = useState<boolean>(false);
  const [gameWords, setGameWords] = useState<VocabularyWord[]>([]);
  const [shuffledEs, setShuffledEs] = useState<string[]>([]);
  const [shuffledHy, setShuffledHy] = useState<string[]>([]);
  const [selectedEs, setSelectedEs] = useState<string | null>(null);
  const [selectedHy, setSelectedHy] = useState<string | null>(null);
  const [matchedPairs, setMatchedPairs] = useState<string[]>([]); // ES words
  const [mismatchedPair, setMismatchedPair] = useState<{ es: string; hy: string } | null>(null);
  const [gameScore, setGameScore] = useState<number>(0);
  const [gameCompleted, setGameCompleted] = useState<boolean>(false);

  // Quiz States
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState<number>(0);
  const [selectedAnswerIndex, setSelectedAnswerIndex] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState<boolean>(false);
  const [quizScore, setQuizScore] = useState<number>(0);
  const [quizFinished, setQuizFinished] = useState<boolean>(false);
  const [wrongAnswers, setWrongAnswers] = useState<number[]>([]); // Tracks index of wrong selected options

  // Learner Progress States (Persisted in LocalStorage)
  const [learnerStreak, setLearnerStreak] = useState<number>(0);
  const [completedActivities, setCompletedActivities] = useState<{
    read: boolean;
    vocabMatch: boolean;
    quizPassed: boolean;
  }>({ read: false, vocabMatch: false, quizPassed: false });

  // Initialize and check speech synthesis compatibility
  useEffect(() => {
    if ('speechSynthesis' in window) {
      setHasVoiceSupport(true);
      // Trigger voice load for Chrome and other browsers
      window.speechSynthesis.getVoices();
    }
    
    // Load local storage progress
    const savedStreak = localStorage.getItem('es_hy_reader_streak');
    if (savedStreak) setLearnerStreak(parseInt(savedStreak, 10));

    const savedActivities = localStorage.getItem('es_hy_reader_activities');
    if (savedActivities) {
      try {
        setCompletedActivities(JSON.parse(savedActivities));
      } catch (e) {
        console.error("Error reading saved progress", e);
      }
    }
  }, []);

  // Save progress helper
  const updateStreakAndProgress = (activity: 'read' | 'vocabMatch' | 'quizPassed') => {
    const updated = { ...completedActivities, [activity]: true };
    setCompletedActivities(updated);
    localStorage.setItem('es_hy_reader_activities', JSON.stringify(updated));

    // Increase streak if we finish a new task and haven't updated today
    const lastActive = localStorage.getItem('es_hy_last_active_date');
    const today = new Date().toDateString();
    
    if (lastActive !== today) {
      const newStreak = learnerStreak + 1;
      setLearnerStreak(newStreak);
      localStorage.setItem('es_hy_reader_streak', newStreak.toString());
      localStorage.setItem('es_hy_last_active_date', today);
    }
  };

  // Sound & Speech Synthesis function
  const playSpeech = (text: string, langCode: string = 'es-ES') => {
    if (!speechEnabled || !('speechSynthesis' in window)) return;
    
    window.speechSynthesis.cancel(); // stop current sound
    
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = langCode;
    utterance.rate = speechRate;
    
    // Attempt to locate a natural sounding voice
    const voices = window.speechSynthesis.getVoices();
    const voice = voices.find(v => v.lang.startsWith(langCode.substring(0, 2)));
    if (voice) {
      utterance.voice = voice;
    }
    
    window.speechSynthesis.speak(utterance);
  };

  // Handle sentence clicking
  const handleSentenceClick = (sentence: Sentence) => {
    setSelectedSentenceId(sentence.id);
    playSpeech(sentence.es);
    
    // Mark text reading as completed when they click a few sentences
    if (sentence.id === storySentences.length) {
      updateStreakAndProgress('read');
    }
  };

  // Filtered Vocabulary list based on search and category
  const filteredVocabulary = useMemo(() => {
    return vocabularyList.filter(item => {
      const matchesSearch = item.es.toLowerCase().includes(vocabSearch.toLowerCase()) || 
                            item.hy.toLowerCase().includes(vocabSearch.toLowerCase());
      const matchesFilter = vocabFilter === 'all' || item.category === vocabFilter;
      return matchesSearch && matchesFilter;
    });
  }, [vocabSearch, vocabFilter]);

  // Set up Vocabulary Matching Game
  const startMatchGame = () => {
    // Select 5 random words
    const shuffled = [...vocabularyList].sort(() => 0.5 - Math.random());
    const selected = shuffled.slice(0, 5);
    
    setGameWords(selected);
    setShuffledEs(selected.map(w => w.es).sort(() => 0.5 - Math.random()));
    setShuffledHy(selected.map(w => w.hy).sort(() => 0.5 - Math.random()));
    
    setSelectedEs(null);
    setSelectedHy(null);
    setMatchedPairs([]);
    setMismatchedPair(null);
    setGameScore(0);
    setGameCompleted(false);
    setGameActive(true);
  };

  // Match Game logic when cards are selected
  useEffect(() => {
    if (selectedEs && selectedHy) {
      const targetWord = gameWords.find(w => w.es === selectedEs);
      
      if (targetWord && targetWord.hy === selectedHy) {
        // MATCH SUCCESS
        setMatchedPairs(prev => [...prev, selectedEs]);
        setSelectedEs(null);
        setSelectedHy(null);
        setGameScore(prev => prev + 20);
        
        // Play pronunciation
        playSpeech(selectedEs);
        
        // Check if all are matched
        if (matchedPairs.length + 1 === 5) {
          setTimeout(() => {
            setGameCompleted(true);
            updateStreakAndProgress('vocabMatch');
          }, 600);
        }
      } else {
        // MISMATCH
        setMismatchedPair({ es: selectedEs, hy: selectedHy });
        
        // Vibrate/reset timeout
        setTimeout(() => {
          setMismatchedPair(null);
          setSelectedEs(null);
          setSelectedHy(null);
        }, 800);
      }
    }
  }, [selectedEs, selectedHy, gameWords, matchedPairs]);

  // Handle quiz answer selection
  const handleAnswerSelect = (optionIndex: number) => {
    if (isAnswered) return;
    setSelectedAnswerIndex(optionIndex);
  };

  // Submit answer and view score feedback
  const submitAnswer = () => {
    if (selectedAnswerIndex === null || isAnswered) return;
    
    const currentQuestion = quizQuestions[currentQuestionIndex];
    const correct = selectedAnswerIndex === currentQuestion.answerIndex;
    
    setIsAnswered(true);
    
    if (correct) {
      setQuizScore(prev => prev + 1);
      playSpeech("¡Excelente!", "es-ES");
    } else {
      setWrongAnswers(prev => [...prev, selectedAnswerIndex]);
      playSpeech("No pasa nada", "es-ES");
    }
  };

  const handleNextQuestion = () => {
    setSelectedAnswerIndex(null);
    setIsAnswered(false);
    setWrongAnswers([]);
    
    if (currentQuestionIndex + 1 < quizQuestions.length) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      setQuizFinished(true);
      if (quizScore >= 4) {
        updateStreakAndProgress('quizPassed');
      }
    }
  };

  const resetQuiz = () => {
    setCurrentQuestionIndex(0);
    setSelectedAnswerIndex(null);
    setIsAnswered(false);
    setQuizScore(0);
    setQuizFinished(false);
    setWrongAnswers([]);
  };

  // Find Armenian equivalent for a Spanish word (for quick hover tooltips)
  const getWordTranslation = (word: string): string => {
    const cleaned = word.replace(/[.,:;]/g, '').toLowerCase().trim();
    const found = vocabularyList.find(item => item.es.toLowerCase() === cleaned);
    return found ? found.hy : '';
  };

  // Helper to highlight a sentence with interactive words
  const renderInteractiveSentence = (sentence: Sentence) => {
    const words = sentence.es.split(' ');
    return (
      <span className="inline-flex flex-wrap gap-x-1">
        {words.map((word, idx) => {
          const cleaned = word.replace(/[.,:;]/g, '').toLowerCase().trim();
          const isHighlighted = sentence.highlights.some(h => h.toLowerCase() === cleaned);
          
          if (isHighlighted) {
            return (
              <span
                key={idx}
                onMouseEnter={() => setHoveredWord(cleaned)}
                onMouseLeave={() => setHoveredWord(null)}
                onClick={(e) => {
                  e.stopPropagation(); // prevent sentence click
                  const found = vocabularyList.find(v => v.es.toLowerCase() === cleaned);
                  if (found) {
                    setSelectedVocabWord(found);
                    setActiveTab('vocabulary');
                    playSpeech(found.es);
                  }
                }}
                className={`relative inline-block cursor-pointer font-semibold border-b-2 transition-colors duration-200
                  ${hoveredWord === cleaned 
                    ? 'border-amber-600 text-amber-600 bg-amber-50 rounded px-0.5' 
                    : 'border-amber-500 text-amber-700 hover:text-amber-900 hover:bg-amber-50'
                  }`}
              >
                {word}
                {/* Micro tooltip */}
                <AnimatePresence>
                  {hoveredWord === cleaned && (
                    <motion.span
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: -26, scale: 1 }}
                      exit={{ opacity: 0, y: 10, scale: 0.95 }}
                      transition={{ duration: 0.15 }}
                      className="absolute left-1/2 -translate-x-1/2 bg-slate-800 text-white text-[11px] font-medium py-1 px-2.5 rounded shadow-lg pointer-events-none whitespace-nowrap z-30"
                    >
                      {getWordTranslation(cleaned)}
                    </motion.span>
                  )}
                </AnimatePresence>
              </span>
            );
          }
          return <span key={idx} className="text-slate-800">{word}</span>;
        })}
      </span>
    );
  };

  return (
    <div id="app-root" className="min-h-screen bg-[#FFFBEB] text-slate-800 font-sans selection:bg-amber-200 selection:text-amber-950 pb-16">
      {/* Dynamic Learning Header Bar */}
      <header id="header-bar" className="sticky top-0 z-40 bg-orange-500 text-white border-b-4 border-orange-700 custom-shadow-orange">
        <div className="max-w-6xl mx-auto px-4 py-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          
          {/* Main App Title */}
          <div className="flex items-center gap-4">
            <div className="bg-white p-2 rounded-2xl shadow-inner text-orange-600">
              <BookOpen className="w-7 h-7" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
                Español a Armenian
                <span className="text-[11px] font-bold px-2.5 py-0.5 bg-amber-200 text-amber-900 rounded-full font-mono uppercase border border-amber-300">A1 • ES - HY</span>
              </h1>
              <p className="text-xs text-orange-100 font-medium">Ինտերակտիվ իսպաներեն ընթերցարան հայերեն թարգմանությամբ</p>
            </div>
          </div>

          {/* Audio controls & User Streak Widget */}
          <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto justify-end">
            
            {/* Speed & Audio controls */}
            <div className="bg-orange-600 border border-orange-700 rounded-xl px-3 py-1.5 flex items-center gap-3 text-xs text-white">
              <button 
                onClick={() => setSpeechEnabled(!speechEnabled)}
                className={`p-1 rounded-md transition-colors ${speechEnabled ? 'text-amber-200 bg-orange-700' : 'text-orange-300 hover:text-white'}`}
                title={speechEnabled ? "Անջատել ձայնը" : "Միացնել ձայնը"}
              >
                {speechEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              </button>
              
              <div className="flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-orange-200" />
                <span className="text-orange-100">Արագություն:</span>
                <select 
                  value={speechRate} 
                  onChange={(e) => setSpeechRate(parseFloat(e.target.value))}
                  className="bg-orange-700 font-bold text-white outline-none cursor-pointer focus:ring-1 focus:ring-amber-400 rounded px-1"
                >
                  <option value="0.7">0.7x (Դանդաղ)</option>
                  <option value="0.9">0.9x</option>
                  <option value="1.0">1.0x (Նորմալ)</option>
                  <option value="1.2">1.2x</option>
                </select>
              </div>
            </div>

            {/* Streak Counter Widget */}
            <div className="bg-amber-100 border-2 border-amber-300 rounded-xl px-3.5 py-1 flex items-center gap-2 text-xs text-amber-900 shadow-sm">
              <Sparkles className="w-4 h-4 text-amber-600 animate-pulse" />
              <div>
                <span className="block font-bold text-amber-950">Շարք: {learnerStreak} օր</span>
                <div className="flex gap-1 mt-0.5">
                  <div className={`w-2 h-1 rounded-full ${completedActivities.read ? 'bg-amber-500' : 'bg-amber-200'}`} title="Ընթերցանություն" />
                  <div className={`w-2 h-1 rounded-full ${completedActivities.vocabMatch ? 'bg-amber-500' : 'bg-amber-200'}`} title="Բառապաշար" />
                  <div className={`w-2 h-1 rounded-full ${completedActivities.quizPassed ? 'bg-amber-500' : 'bg-amber-200'}`} title="Վիկտորինա" />
                </div>
              </div>
            </div>

          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 mt-8">
        
        {/* Navigation Tabs */}
        <div id="navigation-tabs" className="flex flex-wrap border-b-2 border-amber-200 mb-8 pb-3 overflow-x-auto gap-3">
          <button
            onClick={() => setActiveTab('reading')}
            className={`flex items-center gap-2 py-2.5 px-5 font-bold text-sm transition-all rounded-2xl border-2 ${
              activeTab === 'reading'
                ? 'bg-orange-600 text-white border-orange-700 shadow-[0_3px_0_0_#C2410C] scale-102'
                : 'bg-amber-100 text-amber-900 border-amber-200 hover:bg-amber-200 hover:scale-101'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            📖 Ընթերցանություն
            {completedActivities.read && (
              <span className="ml-1 bg-green-500 text-white p-0.5 rounded-full">
                <Check className="w-2.5 h-2.5" />
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('vocabulary')}
            className={`flex items-center gap-2 py-2.5 px-5 font-bold text-sm transition-all rounded-2xl border-2 ${
              activeTab === 'vocabulary'
                ? 'bg-orange-600 text-white border-orange-700 shadow-[0_3px_0_0_#C2410C] scale-102'
                : 'bg-amber-100 text-amber-900 border-amber-200 hover:bg-amber-200 hover:scale-101'
            }`}
          >
            <Languages className="w-4 h-4" />
            🗂️ Բառապաշար & Խաղ
            {completedActivities.vocabMatch && (
              <span className="ml-1 bg-green-500 text-white p-0.5 rounded-full">
                <Check className="w-2.5 h-2.5" />
              </span>
            )}
          </button>

          <button
            onClick={() => setActiveTab('quiz')}
            className={`flex items-center gap-2 py-2.5 px-5 font-bold text-sm transition-all rounded-2xl border-2 ${
              activeTab === 'quiz'
                ? 'bg-orange-600 text-white border-orange-700 shadow-[0_3px_0_0_#C2410C] scale-102'
                : 'bg-amber-100 text-amber-900 border-amber-200 hover:bg-amber-200 hover:scale-101'
            }`}
          >
            <Award className="w-4 h-4" />
            🏆 Գիտելիքի Ստուգում
            {completedActivities.quizPassed && (
              <span className="ml-1 bg-green-500 text-white p-0.5 rounded-full">
                <Check className="w-2.5 h-2.5" />
              </span>
            )}
          </button>
        </div>

        {/* Dynamic Tab Panel Content */}
        <div id="tab-panels">
          
          {/* TAB 1: INTERACTIVE READING */}
          {activeTab === 'reading' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              
              {/* Left Column: The Interactive Story Booklet */}
              <div className="lg:col-span-7 bg-white border-4 border-amber-300 rounded-3xl p-6 sm:p-8 custom-shadow-stone">
                
                {/* Visual Header / Story Metadata */}
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b-2 border-amber-100 pb-5 mb-6 gap-4">
                  <div>
                    <span className="text-xs uppercase tracking-wider text-orange-600 font-bold font-mono">Մակարդակ A1 • Ընթերցանություն</span>
                    <h2 className="text-3xl font-black text-amber-950 mt-1 font-sans">Lucía y Carlos en el mercado</h2>
                    <p className="text-xs text-amber-800 font-medium mt-1">Կտտացրեք ցանկացած նախադասության վրա՝ այն լսելու և թարգմանությունը տեսնելու համար։</p>
                  </div>
                  
                  {/* Inline Toggle Button */}
                  <button 
                    onClick={() => setShowArmenianInLine(!showArmenianInLine)}
                    className={`text-xs px-4 py-2.5 rounded-2xl border-2 font-bold transition-all shrink-0 ${
                      showArmenianInLine 
                        ? 'bg-orange-600 text-white border-orange-700 shadow-[0_3px_0_0_#C2410C] scale-102' 
                        : 'bg-amber-100 text-amber-900 border-amber-300 hover:bg-amber-200'
                    }`}
                  >
                    <Languages className="w-4 h-4 inline mr-1" />
                    {showArmenianInLine ? "Թաքցնել թարգմանությունը" : "Բոլոր թարգմանությունները"}
                  </button>
                </div>

                {/* Story Image / Fallback Placeholder Banner */}
                <div className="relative h-48 sm:h-56 bg-[#FEF3C7] rounded-2xl overflow-hidden mb-8 border-4 border-amber-300 flex flex-col justify-end p-6">
                  <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#d97706_2px,transparent_2px)] [background-size:16px_16px]" />
                  
                  <div className="absolute top-4 right-4 bg-white px-3 py-1.5 rounded-xl text-xs font-bold text-amber-950 border-2 border-amber-400 flex items-center gap-1.5 shadow-sm">
                    <Store className="w-4 h-4 text-orange-600" />
                    Boutique de Ropa
                  </div>

                  <div className="relative z-10 max-w-md bg-white/90 backdrop-blur-sm p-4 rounded-xl border-2 border-amber-200">
                    <span className="text-[10px] uppercase tracking-widest text-orange-700 font-extrabold bg-amber-200 px-2 py-0.5 rounded-md">Story Scene</span>
                    <h3 className="text-lg font-black text-amber-950 mt-1.5">Լուսիան և Կառլոսը հագուստի խանութում</h3>
                    <p className="text-xs text-amber-900 mt-1 font-medium leading-relaxed">Նրանք սպասում են խանութի բացվելուն, որպեսզի գնեն նոր զգեստ, շարֆ, կոշիկներ ու գուլպաներ։</p>
                  </div>
                </div>

                {/* Sentences Container */}
                <div className="space-y-4">
                  {storySentences.map((sentence) => {
                    const isSelected = selectedSentenceId === sentence.id;
                    return (
                      <div
                        key={sentence.id}
                        onClick={() => handleSentenceClick(sentence)}
                        className={`sentence-btn p-4 rounded-2xl border-2 transition-all duration-200 cursor-pointer ${
                          isSelected
                            ? 'active-sentence bg-[#FCD34D] border-[#D97706] border-l-8 shadow-sm scale-101'
                            : 'bg-white hover:bg-[#FEF3C7] border-amber-200/60 hover:border-amber-300 hover:scale-[1.005]'
                        }`}
                      >
                        <div className="flex items-start gap-3.5">
                          {/* Left Number Bubble */}
                          <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-mono font-extrabold shrink-0 mt-0.5 transition-colors border-2 ${
                            isSelected 
                              ? 'bg-orange-600 border-orange-800 text-white shadow-sm' 
                              : 'bg-amber-100 border-amber-300 text-amber-950'
                          }`}>
                            {sentence.id}
                          </div>

                          {/* Text Body */}
                          <div className="flex-1 space-y-2">
                            {/* Spanish original sentence with active interactive words */}
                            <p className="text-lg font-medium leading-relaxed font-sans text-stone-900">
                              {renderInteractiveSentence(sentence)}
                            </p>

                            {/* Armenian Translation */}
                            {(isSelected || showArmenianInLine) && (
                              <motion.p
                                initial={{ opacity: 0, y: -4 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="text-sm text-amber-900/80 font-medium leading-relaxed pl-0.5"
                              >
                                {sentence.hy}
                              </motion.p>
                            )}
                          </div>

                          {/* Audio Play Trigger Icon */}
                          <div className={`p-1.5 rounded-lg shrink-0 opacity-0 group-hover:opacity-100 transition-opacity ${
                            isSelected ? 'opacity-100 text-orange-600' : 'text-amber-500 hover:text-orange-600'
                          }`}>
                            <Volume2 className="w-5 h-5" />
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

              </div>

              {/* Right Column: Educational translation inspector and helper panel */}
              <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-[100px]">
                
                {/* Translator Panel */}
                <div className="bg-white border-4 border-amber-300 rounded-3xl p-6 custom-shadow-stone">
                  <div className="flex items-center gap-2 border-b-2 border-amber-100 pb-4 mb-4">
                    <Languages className="w-5 h-5 text-orange-500" />
                    <h3 className="font-extrabold text-amber-950 text-base">Ակտիվ նախադասության թարգմանիչ</h3>
                  </div>

                  {selectedSentenceId !== null ? (
                    (() => {
                      const sentence = storySentences.find(s => s.id === selectedSentenceId);
                      if (!sentence) return null;
                      return (
                        <div className="space-y-4">
                          <div className="bg-[#FFFBEB] p-4 rounded-2xl border-2 border-amber-200">
                            <span className="text-[10px] uppercase font-bold tracking-widest text-orange-600 font-mono block mb-1">իսպաներեն</span>
                            <p className="text-lg font-sans font-bold text-amber-950 leading-relaxed">{sentence.es}</p>
                            
                            <button
                              onClick={() => playSpeech(sentence.es)}
                              className="mt-3 inline-flex items-center gap-1.5 text-xs bg-orange-500 hover:bg-orange-600 text-white font-bold px-4 py-2 rounded-xl border-2 border-orange-600 transition-colors custom-shadow-orange"
                            >
                              <Volume2 className="w-3.5 h-3.5" />
                              Լսել արտասանությունը
                            </button>
                          </div>

                          <div className="bg-[#FEF3C7] p-4 rounded-2xl border-2 border-amber-300">
                            <span className="text-[10px] uppercase font-bold tracking-widest text-amber-700 font-mono block mb-1">հայերեն թարգմանություն</span>
                            <p className="text-base text-amber-950 font-bold leading-relaxed">{sentence.hy}</p>
                          </div>

                          {/* Key Vocabulary words in this sentence */}
                          <div>
                            <span className="text-xs font-bold text-amber-800 block mb-2">Նախադասության հիմնական բառերը</span>
                            <div className="flex flex-wrap gap-2">
                              {sentence.highlights.map((h, i) => {
                                const foundWord = vocabularyList.find(item => item.es.toLowerCase() === h.toLowerCase());
                                if (!foundWord) return null;
                                return (
                                  <button
                                    key={i}
                                    onClick={() => {
                                      setSelectedVocabWord(foundWord);
                                      setActiveTab('vocabulary');
                                      playSpeech(foundWord.es);
                                    }}
                                    className="bg-white hover:bg-[#FEF3C7] border-2 border-amber-200 rounded-xl px-3 py-1.5 text-xs text-amber-900 font-bold transition-all flex items-center gap-1.5 hover:scale-[1.02]"
                                  >
                                    <span className="text-orange-600 font-bold">{foundWord.es}</span>
                                    <span className="text-amber-300">•</span>
                                    <span className="text-amber-800">{foundWord.hy}</span>
                                    <ChevronRight className="w-3.5 h-3.5 text-orange-500" />
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      );
                    })()
                  ) : (
                    <div className="text-center py-8 text-amber-700/60 text-sm">
                      <Info className="w-8 h-8 text-amber-400 mx-auto mb-2" />
                      Ընտրեք նախադասություն՝ արագ վերլուծություն տեսնելու համար։
                    </div>
                  )}
                </div>

                {/* Helpful Grammar Tip Card */}
                <div className="bg-[#FCD34D]/30 border-4 border-amber-300 rounded-3xl p-6 relative overflow-hidden">
                  <div className="absolute -right-8 -bottom-8 opacity-10 text-orange-500">
                    <Sparkles className="w-32 h-32" />
                  </div>
                  
                  <span className="text-[10px] uppercase font-bold tracking-widest text-white bg-orange-500 px-3 py-1 rounded-full border border-orange-600 font-mono">Իսպաներենի Կանոն</span>
                  <h4 className="font-extrabold text-amber-950 mt-3 text-lg">«Ir a + infinitivo» (Ապառնի ժամանակ)</h4>
                  <p className="text-xs text-amber-900 mt-1.5 font-medium leading-relaxed">
                    Տեքստում շատ հաճախ հանդիպում է այս կառույցը: Օրինակ՝ <strong>«va a abrir»</strong> (բացվելու է), <strong>«va a cerrar»</strong> (փակվելու է), <strong>«van a entrar»</strong> (մտնելու են):
                  </p>
                  <p className="text-xs text-amber-900 mt-2 font-medium leading-relaxed">
                    Սա օգտագործվում է մոտակա ապագայում պլանավորված գործողությունները նկարագրելու համար և թարգմանվում է որպես «պատրաստվում է անել» կամ «կանի»:
                  </p>
                </div>

                {/* Progress Card */}
                <div className="bg-white border-4 border-amber-300 rounded-3xl p-6 custom-shadow-stone">
                  <h4 className="font-extrabold text-amber-950 text-sm mb-3.5">Ուսումնական առաջընթաց</h4>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-amber-800 font-bold">Կարդացած նախադասություններ</span>
                      <span className="font-extrabold text-amber-950">12 / 12</span>
                    </div>
                    <div className="w-full bg-amber-100 h-3 rounded-full overflow-hidden border border-amber-200">
                      <div className="bg-orange-500 h-full rounded-full" style={{ width: '100%' }} />
                    </div>

                    <div className="flex items-center gap-3 pt-3 border-t-2 border-amber-150">
                      <div className="p-2 bg-green-100 border border-green-300 rounded-xl text-green-700 shrink-0">
                        <Check className="w-4 h-4" />
                      </div>
                      <div>
                        <span className="block text-xs font-bold text-amber-950">Տեքստը կարդացված է</span>
                        <span className="block text-[11px] text-amber-700 font-medium">Կարող եք անցնել բառապաշարի յուրացմանը</span>
                      </div>
                    </div>
                  </div>
                </div>

              </div>

            </div>
          )}

          {/* TAB 2: VOCABULARY EXPLORER & GAME */}
          {activeTab === 'vocabulary' && (
            <div className="space-y-12">
              
              {/* SECTION A: MATCHING GAME CHANGER */}
              <div id="vocabulary-game-section" className="bg-[#FEF3C7] border-4 border-amber-300 rounded-3xl p-6 sm:p-8 custom-shadow-stone">
                
                {/* Game Header */}
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b-2 border-amber-300 pb-5 mb-6">
                  <div>
                    <div className="flex items-center gap-2">
                      <Gamepad2 className="w-5 h-5 text-orange-600 animate-bounce" />
                      <span className="text-xs font-bold uppercase tracking-wider text-orange-700 font-mono">Ինտերակտիվ Խաղ</span>
                    </div>
                    <h2 className="text-2xl font-black text-amber-950 mt-1">Բառերի համապատասխանեցում (Matching Game)</h2>
                    <p className="text-xs text-amber-900 font-medium mt-1">Միացրեք իսպաներեն բառերը իրենց հայերեն թարգմանությունների հետ՝ միավորներ վաստակելու համար:</p>
                  </div>

                  {!gameActive && (
                    <button
                      onClick={startMatchGame}
                      className="bg-orange-500 hover:bg-orange-600 text-white font-bold text-sm py-3 px-6 rounded-2xl flex items-center gap-2 transition-colors border-2 border-orange-700 custom-shadow-orange cursor-pointer"
                    >
                      <Play className="w-4 h-4 fill-current" />
                      Սկսել Խաղը
                    </button>
                  )}
                </div>

                {/* ACTIVE GAME CANVAS */}
                {gameActive && (
                  <div>
                    {gameCompleted ? (
                      <motion.div 
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="text-center py-10 bg-white rounded-2xl border-4 border-amber-300 p-6 custom-shadow-stone"
                      >
                        <Trophy className="w-16 h-16 text-orange-500 mx-auto mb-4 animate-bounce" />
                        <h3 className="text-2xl font-black text-amber-950">Շնորհավորո՜ւմ ենք</h3>
                        <p className="text-sm text-amber-800 font-medium mt-1">Դուք հաջողությամբ համապատասխանեցրիք բոլոր 5 բառերը:</p>
                        
                        <div className="bg-amber-100 rounded-2xl p-4 max-w-xs mx-auto my-6 border-2 border-amber-300 flex justify-around">
                          <div>
                            <span className="block text-xs text-amber-700 font-bold">Վաստակած միավորներ</span>
                            <span className="font-extrabold text-xl text-orange-600">+{gameScore} միավոր</span>
                          </div>
                          <div className="border-l-2 border-amber-300" />
                          <div>
                            <span className="block text-xs text-amber-700 font-bold">Ճշգրտություն</span>
                            <span className="font-extrabold text-xl text-amber-950">100%</span>
                          </div>
                        </div>

                        <div className="flex justify-center gap-3">
                          <button
                            onClick={startMatchGame}
                            className="bg-orange-500 hover:bg-orange-600 text-white font-bold text-sm py-2.5 px-6 rounded-xl border-2 border-orange-700 custom-shadow-orange cursor-pointer"
                          >
                            Խաղալ կրկին
                          </button>
                          <button
                            onClick={() => {
                              setGameActive(false);
                            }}
                            className="bg-amber-100 hover:bg-amber-200 text-amber-950 font-bold text-sm py-2.5 px-6 rounded-xl border-2 border-amber-300 cursor-pointer"
                          >
                            Փակել խաղը
                          </button>
                        </div>
                      </motion.div>
                    ) : (
                      <div className="space-y-6">
                        {/* Score Board */}
                        <div className="flex flex-col sm:flex-row justify-between items-center gap-3 text-xs bg-white border-2 border-amber-300 rounded-xl p-3 px-4 shadow-sm">
                          <div className="flex items-center gap-1.5 text-amber-900 font-medium">
                            <Info className="w-4 h-4 text-orange-600 shrink-0" />
                            <span>Ընտրեք իսպաներեն բառը ձախից, ապա համապատասխան հայերենը՝ աջից:</span>
                          </div>
                          <div className="font-extrabold text-amber-950 whitespace-nowrap bg-amber-200 border border-amber-300 px-3 py-1 rounded-lg">
                            Միավորներ: <span className="text-orange-600 text-sm">{gameScore}</span>
                          </div>
                        </div>

                        {/* Split Columns Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          
                          {/* Spanish Left Column */}
                          <div className="space-y-3">
                            <span className="text-xs uppercase font-extrabold tracking-widest text-orange-700 block mb-1 font-mono">Իսպաներեն բառեր</span>
                            {shuffledEs.map((esWord) => {
                              const isMatched = matchedPairs.includes(esWord);
                              const isSelected = selectedEs === esWord;
                              const isWrong = mismatchedPair?.es === esWord;
                              
                              return (
                                <button
                                  key={esWord}
                                  disabled={isMatched}
                                  onClick={() => setSelectedEs(esWord)}
                                  className={`w-full p-4 rounded-xl font-bold text-base text-left transition-all flex items-center justify-between border-2 ${
                                    isMatched
                                      ? 'bg-teal-500 border-teal-700 text-white opacity-80 custom-shadow-teal scale-[0.99]'
                                      : isSelected
                                      ? 'bg-orange-500 border-orange-700 text-white shadow-md scale-102'
                                      : isWrong
                                      ? 'bg-rose-500 border-rose-700 text-white animate-shake'
                                      : 'bg-white border-amber-200 text-amber-950 hover:bg-amber-50 hover:border-amber-300 hover:scale-101'
                                  }`}
                                >
                                  <span>{esWord}</span>
                                  {isMatched ? (
                                    <CheckCircle2 className="w-5 h-5 text-white shrink-0" />
                                  ) : isWrong ? (
                                    <XCircle className="w-5 h-5 text-white shrink-0" />
                                  ) : null}
                                </button>
                              );
                            })}
                          </div>

                          {/* Armenian Right Column */}
                          <div className="space-y-3">
                            <span className="text-xs uppercase font-extrabold tracking-widest text-amber-800 block mb-1 font-mono">Հայերեն թարգմանություններ</span>
                            {shuffledHy.map((hyWord) => {
                              // Find corresponding Spanish word for checked states
                              const vocab = gameWords.find(w => w.hy === hyWord);
                              const isMatched = vocab ? matchedPairs.includes(vocab.es) : false;
                              const isSelected = selectedHy === hyWord;
                              const isWrong = mismatchedPair?.hy === hyWord;

                              return (
                                <button
                                  key={hyWord}
                                  disabled={isMatched}
                                  onClick={() => setSelectedHy(hyWord)}
                                  className={`w-full p-4 rounded-xl font-bold text-base text-left transition-all flex items-center justify-between border-2 ${
                                    isMatched
                                      ? 'bg-teal-500 border-teal-700 text-white opacity-80 custom-shadow-teal scale-[0.99]'
                                      : isSelected
                                      ? 'bg-orange-500 border-orange-700 text-white shadow-md scale-102'
                                      : isWrong
                                      ? 'bg-rose-500 border-rose-700 text-white animate-shake'
                                      : 'bg-white border-amber-200 text-amber-950 hover:bg-amber-50 hover:border-amber-300 hover:scale-101'
                                  }`}
                                >
                                  <span>{hyWord}</span>
                                  {isMatched ? (
                                    <CheckCircle2 className="w-5 h-5 text-white shrink-0" />
                                  ) : isWrong ? (
                                    <XCircle className="w-5 h-5 text-white shrink-0" />
                                  ) : null}
                                </button>
                              );
                            })}
                          </div>

                        </div>

                        {/* Cancel Button */}
                        <div className="text-right">
                          <button
                            onClick={() => setGameActive(false)}
                            className="text-amber-800 hover:text-orange-600 text-xs font-bold"
                          >
                            Չեղարկել խաղը
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* GAME PRE-START BANNER */}
                {!gameActive && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
                    <div className="bg-white p-4 rounded-2xl border-2 border-amber-300 flex items-start gap-3 shadow-sm">
                      <div className="p-2.5 bg-amber-100 rounded-xl text-orange-600 shrink-0 border border-amber-200">
                        <BrainCircuit className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="font-extrabold text-xs text-amber-950">Մտապահեք բառերը</h4>
                        <p className="text-[11px] text-amber-800 font-medium mt-0.5">Ամրապնդեք ձեր հիշողությունը արագ համադրումներով։</p>
                      </div>
                    </div>
                    
                    <div className="bg-white p-4 rounded-2xl border-2 border-amber-300 flex items-start gap-3 shadow-sm">
                      <div className="p-2.5 bg-amber-100 rounded-xl text-orange-600 shrink-0 border border-amber-200">
                        <Trophy className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="font-extrabold text-xs text-amber-950">Հավաքեք միավորներ</h4>
                        <p className="text-[11px] text-amber-800 font-medium mt-0.5">Յուրաքանչյուր ճիշտ պատասխան բերում է +20 միավոր։</p>
                      </div>
                    </div>

                    <div className="bg-white p-4 rounded-2xl border-2 border-amber-300 flex items-start gap-3 shadow-sm">
                      <div className="p-2.5 bg-amber-100 rounded-xl text-orange-600 shrink-0 border border-amber-200">
                        <Sparkles className="w-4 h-4" />
                      </div>
                      <div>
                        <h4 className="font-extrabold text-xs text-amber-950">Բարձրացրեք շարքը</h4>
                        <p className="text-[11px] text-amber-800 font-medium mt-0.5">Լրացրեք խաղը՝ ամենօրյա շարքը երկարացնելու համար:</p>
                      </div>
                    </div>
                  </div>
                )}

              </div>

              {/* SECTION B: EXPLORABLE DICTIONARY */}
              <div id="dictionary-section">
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-6">
                  <div>
                    <h2 className="text-2xl font-black text-amber-950">Բառապաշարի Ուսումնասիրություն</h2>
                    <p className="text-xs text-amber-800 font-medium mt-0.5">Տեքստի բոլոր 19 կարևորագույն բառերը՝ հայերեն բացատրությամբ և արտասանությամբ:</p>
                  </div>

                  {/* Search and category filters */}
                  <div className="flex flex-col sm:flex-row gap-2.5 w-full md:w-auto">
                    
                    {/* Search Field */}
                    <div className="relative flex-1 sm:w-64">
                      <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-orange-600" />
                      <input
                        type="text"
                        placeholder="Որոնել բառը..."
                        value={vocabSearch}
                        onChange={(e) => setVocabSearch(e.target.value)}
                        className="w-full bg-white border-2 border-amber-300 rounded-xl py-2 pl-10 pr-4 text-xs font-bold focus:ring-2 focus:ring-orange-400 outline-none text-amber-950 placeholder-amber-700/50"
                      />
                    </div>

                    {/* Filter Selector */}
                    <div className="flex bg-amber-200/50 p-1 rounded-xl border-2 border-amber-300">
                      <button
                        onClick={() => setVocabFilter('all')}
                        className={`text-xs px-3.5 py-1.5 rounded-lg font-bold transition-all ${vocabFilter === 'all' ? 'bg-orange-600 text-white shadow-sm' : 'text-amber-950 hover:bg-amber-100/50'}`}
                      >
                        Բոլորը
                      </button>
                      <button
                        onClick={() => setVocabFilter('noun')}
                        className={`text-xs px-3.5 py-1.5 rounded-lg font-bold transition-all ${vocabFilter === 'noun' ? 'bg-orange-600 text-white shadow-sm' : 'text-amber-950 hover:bg-amber-100/50'}`}
                      >
                        Գոյական
                      </button>
                      <button
                        onClick={() => setVocabFilter('verb')}
                        className={`text-xs px-3.5 py-1.5 rounded-lg font-bold transition-all ${vocabFilter === 'verb' ? 'bg-orange-600 text-white shadow-sm' : 'text-amber-950 hover:bg-amber-100/50'}`}
                      >
                        Բայ
                      </button>
                    </div>

                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                  
                  {/* Word List Deck */}
                  <div className="lg:col-span-7 bg-white border-4 border-amber-300 rounded-3xl p-4 sm:p-6 custom-shadow-stone max-h-[580px] overflow-y-auto">
                    {filteredVocabulary.length > 0 ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        {filteredVocabulary.map((word) => {
                          const isSelected = selectedVocabWord?.es === word.es;
                          const CustomIcon = iconMap[word.icon] || Store;
                          
                          return (
                            <div
                              key={word.es}
                              onClick={() => {
                                setSelectedVocabWord(word);
                                playSpeech(word.es);
                              }}
                              className={`p-4 rounded-2xl border-2 text-left transition-all duration-200 cursor-pointer flex items-center justify-between ${
                                isSelected
                                  ? 'bg-[#FEF3C7] border-orange-500 shadow-sm'
                                  : 'bg-white border-amber-100 hover:bg-amber-50 hover:border-amber-300'
                              }`}
                            >
                              <div className="flex items-center gap-3">
                                <div className={`p-2.5 rounded-xl transition-all border-2 ${
                                  isSelected ? 'bg-orange-600 border-orange-700 text-white' : 'bg-amber-100 border-amber-200 text-amber-950'
                                }`}>
                                  <CustomIcon className="w-4 h-4" />
                                </div>
                                <div>
                                  <span className="block font-sans font-extrabold text-amber-950">{word.es}</span>
                                  <span className="block text-[11px] text-amber-700 font-mono mt-0.5">/{word.pronunciation}/</span>
                                </div>
                              </div>
                              <div className="text-right shrink-0">
                                <span className="block text-sm font-bold text-amber-950">{word.hy}</span>
                                <span className={`inline-block text-[9px] px-2 py-0.5 rounded-md mt-1 font-mono uppercase font-bold border ${
                                  word.category === 'noun' ? 'bg-blue-100 text-blue-800 border-blue-200' : 'bg-green-100 text-green-800 border-green-200'
                                }`}>
                                  {word.category === 'noun' ? 'Գոյական' : 'Բայ'}
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="text-center py-12 text-amber-800/60 font-medium">
                        <Frown className="w-10 h-10 text-amber-400 mx-auto mb-2" />
                        Բառեր չեն գտնվել
                      </div>
                    )}
                  </div>

                  {/* Active Word Detail Inspector */}
                  <div className="lg:col-span-5 bg-white border-4 border-amber-300 rounded-3xl p-6 custom-shadow-stone">
                    {selectedVocabWord ? (
                      <div className="space-y-6">
                        {/* Word Hero Header */}
                        <div className="flex items-center gap-4">
                          <div className="bg-orange-500 border-2 border-orange-700 text-white p-4 rounded-2xl shadow-sm custom-shadow-orange">
                            {(() => {
                              const CustomIcon = iconMap[selectedVocabWord.icon] || Store;
                              return <CustomIcon className="w-7 h-7" />;
                            })()}
                          </div>
                          <div>
                            <span className="text-[10px] uppercase font-extrabold tracking-widest text-orange-600 block font-mono">
                              {selectedVocabWord.category === 'noun' ? 'Գոյական (Sustantivo)' : 'Բայ (Verbo)'}
                            </span>
                            <h3 className="text-2xl font-black font-sans text-amber-950 mt-0.5">{selectedVocabWord.es}</h3>
                            <span className="text-xs text-amber-800 font-mono block">Տառադարձում՝ <strong>[{selectedVocabWord.pronunciation}]</strong></span>
                          </div>
                        </div>

                        {/* Translation Block */}
                        <div className="bg-[#FFFBEB] rounded-2xl p-4.5 border-2 border-amber-300">
                          <span className="text-[10px] uppercase font-bold text-amber-700 font-mono block mb-1">Հայերեն թարգմանություն</span>
                          <p className="text-xl font-extrabold text-amber-950">{selectedVocabWord.hy}</p>
                        </div>

                        {/* Speech trigger button */}
                        <button
                          onClick={() => playSpeech(selectedVocabWord.es)}
                          className="w-full bg-orange-500 hover:bg-orange-600 text-white font-bold text-sm py-3 px-4 rounded-xl flex items-center justify-center gap-2.5 transition-colors border-2 border-orange-700 custom-shadow-orange cursor-pointer"
                        >
                          <Volume2 className="w-4.5 h-4.5" />
                          Լսել ճիշտ արտասանությունը
                        </button>

                        {/* Context Example usage */}
                        <div className="border-t-2 border-amber-100 pt-5 space-y-3.5">
                          <h4 className="font-extrabold text-amber-950 text-xs">Օգտագործումը տեքստում (Context)</h4>
                          
                          <div className="bg-[#FEF3C7]/40 rounded-xl p-3.5 border-2 border-amber-200">
                            <span className="text-[9px] uppercase font-bold tracking-wider text-orange-600 block font-mono mb-1">Իսպաներեն</span>
                            <p className="text-sm font-bold font-sans text-amber-950 italic leading-relaxed">
                              "{selectedVocabWord.exampleEs}"
                            </p>
                          </div>

                          <div className="bg-[#FFFBEB] rounded-xl p-3.5 border-2 border-amber-200">
                            <span className="text-[9px] uppercase font-bold tracking-wider text-amber-700 block font-mono mb-1">Հայերեն</span>
                            <p className="text-sm text-amber-900 font-medium leading-relaxed">
                              "{selectedVocabWord.exampleHy}"
                            </p>
                          </div>
                        </div>

                      </div>
                    ) : (
                      <div className="text-center py-12 text-amber-800/50">
                        <Info className="w-10 h-10 text-amber-400 mx-auto mb-2" />
                        Ընտրեք ցանկացած բառ՝ մանրամասն բացատրությունը տեսնելու համար։
                      </div>
                    )}
                  </div>

                </div>
              </div>

            </div>
          )}

          {/* TAB 3: QUIZ SYSTEM */}
          {activeTab === 'quiz' && (
            <div className="max-w-2xl mx-auto">
              
              {!quizFinished ? (
                <div className="bg-white border border-stone-200 rounded-3xl p-6 sm:p-8 shadow-sm">
                  
                  {/* Quiz Header Progress */}
                  <div className="flex justify-between items-center border-b border-stone-100 pb-4 mb-6 text-xs">
                    <span className="font-medium text-stone-500">
                      Հարց <span className="text-stone-800 font-bold">{currentQuestionIndex + 1}</span> / {quizQuestions.length}
                    </span>
                    
                    {/* Progress Bar indicator */}
                    <div className="flex gap-1">
                      {quizQuestions.map((_, idx) => (
                        <div 
                          key={idx}
                          className={`w-6 h-1.5 rounded-full transition-all ${
                            idx === currentQuestionIndex 
                              ? 'bg-amber-500' 
                              : idx < currentQuestionIndex 
                              ? 'bg-green-500' 
                              : 'bg-stone-200'
                          }`}
                        />
                      ))}
                    </div>

                    <span className="font-semibold text-amber-600">
                      Ճիշտ՝ {quizScore}
                    </span>
                  </div>

                  {/* Active Question Content */}
                  {(() => {
                    const q = quizQuestions[currentQuestionIndex];
                    return (
                      <div className="space-y-6">
                        
                        {/* Question title */}
                        <div>
                          <span className="text-xs uppercase tracking-wider text-amber-600 font-semibold font-mono">Ընթերցանության ստուգում</span>
                          <h3 className="text-lg font-bold text-stone-900 mt-1 leading-relaxed">
                            {q.question}
                          </h3>
                        </div>

                        {/* Options Buttons */}
                        <div className="space-y-3">
                          {q.options.map((option, idx) => {
                            const isSelected = selectedAnswerIndex === idx;
                            const isCorrectAnswer = idx === q.answerIndex;
                            const hasBeenAnswered = isAnswered;
                            const showWrongBg = hasBeenAnswered && isSelected && !isCorrectAnswer;
                            const showCorrectBg = hasBeenAnswered && isCorrectAnswer;

                            return (
                              <button
                                key={idx}
                                disabled={hasBeenAnswered}
                                onClick={() => handleAnswerSelect(idx)}
                                className={`w-full p-4 rounded-xl text-left text-sm font-medium transition-all flex items-center justify-between border ${
                                  showCorrectBg
                                    ? 'bg-green-50 border-green-300 text-green-800'
                                    : showWrongBg
                                    ? 'bg-red-50 border-red-200 text-red-800'
                                    : isSelected
                                    ? 'bg-amber-50 border-amber-500 text-amber-900 shadow-sm'
                                    : 'bg-stone-50/50 hover:bg-stone-50 border-stone-200 text-stone-700 hover:text-stone-900 hover:border-stone-300'
                                }`}
                              >
                                <div className="flex items-center gap-3">
                                  <div className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-semibold ${
                                    isSelected 
                                      ? 'bg-amber-500 text-white' 
                                      : 'bg-stone-200 text-stone-600'
                                  }`}>
                                    {String.fromCharCode(65 + idx)}
                                  </div>
                                  <span>{option}</span>
                                </div>

                                {showCorrectBg && (
                                  <CheckCircle2 className="w-5 h-5 text-green-600 shrink-0" />
                                )}
                                {showWrongBg && (
                                  <XCircle className="w-5 h-5 text-red-600 shrink-0" />
                                )}
                              </button>
                            );
                          })}
                        </div>

                        {/* Actions block & Explanations slide-in */}
                        <div className="pt-4 border-t border-stone-100">
                          
                          <AnimatePresence>
                            {isAnswered && (
                              <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                className="bg-stone-50 border border-stone-150 rounded-2xl p-4.5 mb-5"
                              >
                                <div className="flex items-center gap-2 mb-1.5">
                                  <Info className="w-4.5 h-4.5 text-amber-600" />
                                  <span className="font-bold text-xs text-stone-800">Բացատրություն</span>
                                </div>
                                <p className="text-xs text-stone-600 leading-relaxed">
                                  {q.explanation}
                                </p>
                              </motion.div>
                            )}
                          </AnimatePresence>

                          <div className="flex justify-end">
                            {!isAnswered ? (
                              <button
                                onClick={submitAnswer}
                                disabled={selectedAnswerIndex === null}
                                className={`font-medium text-xs py-2.5 px-6 rounded-xl transition-all shadow-sm ${
                                  selectedAnswerIndex !== null
                                    ? 'bg-amber-500 hover:bg-amber-600 text-white cursor-pointer'
                                    : 'bg-stone-100 text-stone-400 cursor-not-allowed'
                                }`}
                              >
                                Հաստատել պատասխանը
                              </button>
                            ) : (
                              <button
                                onClick={handleNextQuestion}
                                className="bg-stone-900 hover:bg-stone-850 text-white font-medium text-xs py-2.5 px-6 rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
                              >
                                {currentQuestionIndex + 1 === quizQuestions.length ? "Ավարտել" : "Հաջորդ հարցը"}
                                <ArrowRight className="w-3.5 h-3.5" />
                              </button>
                            )}
                          </div>

                        </div>

                      </div>
                    );
                  })()}

                </div>
              ) : (
                /* Report Card Summary view */
                <motion.div
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-white border border-stone-200 rounded-3xl p-8 text-center shadow-sm"
                >
                  <Trophy className="w-16 h-16 text-amber-500 mx-auto mb-4 animate-bounce" />
                  <h3 className="text-2xl font-bold text-stone-950">Գիտելիքի Ստուգման Ավարտ</h3>
                  <p className="text-sm text-stone-500 mt-1">Ահա ձեր ընթերցանության արդյունքը:</p>

                  {/* Circular visual Score card */}
                  <div className="relative w-36 h-36 mx-auto my-8 flex items-center justify-center bg-stone-50 border border-stone-100 rounded-full">
                    <div className="text-center">
                      <span className="block text-4xl font-extrabold text-stone-950">{quizScore} / 5</span>
                      <span className="text-[10px] font-semibold text-stone-400 uppercase tracking-widest block mt-0.5">ճիշտ պատասխան</span>
                    </div>
                    {quizScore >= 4 && (
                      <div className="absolute -top-1 -right-1 bg-amber-500 text-white p-1.5 rounded-full shadow-md animate-pulse">
                        <Sparkles className="w-4 h-4" />
                      </div>
                    )}
                  </div>

                  <div className="bg-[#FAF8F5] rounded-2xl p-5 max-w-sm mx-auto mb-8 border border-amber-100">
                    <h4 className="font-bold text-stone-900 text-xs uppercase tracking-wider font-mono">Գնահատական</h4>
                    <p className="text-sm text-stone-700 mt-1.5 font-medium">
                      {quizScore === 5 ? (
                        "🥇 Գերազանց! Դուք հրաշալի հասկացել եք ողջ տեքստը:"
                      ) : quizScore >= 4 ? (
                        "✨ Շատ լավ! Մի քանի մանրուք է միայն վրիպել:"
                      ) : quizScore >= 2 ? (
                        "📚 Բավարար է: Խորհուրդ ենք տալիս ևս մեկ անգամ կարդալ տեքստը:"
                      ) : (
                        "🧐 Փորձեք նորից: Կարդացեք նախադասությունները և սովորեք բառերը:"
                      )}
                    </p>
                  </div>

                  <div className="flex justify-center gap-3">
                    <button
                      onClick={resetQuiz}
                      className="bg-amber-500 hover:bg-amber-600 text-white font-medium text-xs py-2.5 px-6 rounded-xl transition-all shadow-sm cursor-pointer flex items-center gap-2"
                    >
                      <RotateCcw className="w-4 h-4" />
                      Անցնել նորից
                    </button>
                    <button
                      onClick={() => setActiveTab('reading')}
                      className="bg-stone-100 hover:bg-stone-200 text-stone-700 font-medium text-xs py-2.5 px-6 rounded-xl transition-all cursor-pointer"
                    >
                      Վերադառնալ տեքստին
                    </button>
                  </div>

                </motion.div>
              )}

            </div>
          )}

        </div>
      </main>
    </div>
  );
}
