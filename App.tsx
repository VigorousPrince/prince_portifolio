import React, { useState, useEffect, useCallback } from 'react';
import { questionPool } from './data/questions';
import { Question, ExamResult, AppView } from './types';
import { LucideTimer, LucideCheckCircle, LucideXCircle, LucideRotateCcw, LucidePlay, LucideAward, LucideAlertTriangle } from 'lucide-react';

// Utility to shuffle array
const shuffleArray = <T,>(array: T[]): T[] => {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
};

// --- Components ---

// 1. Timer Component
const Timer: React.FC<{ timeRemaining: number }> = ({ timeRemaining }) => {
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <div className={`flex items-center gap-2 font-mono text-xl font-bold ${timeRemaining < 60 ? 'text-red-600 animate-pulse' : 'text-slate-700'}`}>
      <LucideTimer className="w-5 h-5" />
      {formatTime(timeRemaining)}
    </div>
  );
};

// 2. Home Component
const Home: React.FC<{ onStart: () => void }> = ({ onStart }) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] text-center space-y-8 animate-fade-in">
      <div className="bg-blue-100 p-4 rounded-full">
        <LucideAward className="w-16 h-16 text-blue-600" />
      </div>
      <div>
        <h1 className="text-4xl font-extrabold text-slate-800 mb-4">Traffic Rules Exam</h1>
        <p className="text-lg text-slate-600 max-w-lg mx-auto">
          Ikizamini cy'amategeko y'umuhanda. Prepare for your provisional driving license exam in Rwanda.
        </p>
      </div>
      
      <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 text-left max-w-md w-full">
        <h3 className="font-semibold text-slate-800 mb-3 border-b pb-2">Exam Rules / Amabwiriza:</h3>
        <ul className="space-y-2 text-sm text-slate-600">
          <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-blue-500"></div>20 Questions (Ibibazo 20)</li>
          <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-blue-500"></div>20 Minutes (Iminota 20)</li>
          <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-blue-500"></div>Pass Mark: 12/20 (Amanota yo gutsinda)</li>
          <li className="flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-blue-500"></div>Questions are random (Ibibazo biza bitunguranye)</li>
        </ul>
      </div>

      <button 
        onClick={onStart}
        className="group relative inline-flex items-center justify-center px-8 py-3 text-lg font-medium text-white transition-all duration-200 bg-blue-600 rounded-full hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-600 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
      >
        <LucidePlay className="w-5 h-5 mr-2" />
        Tangira Ikizamini (Start)
      </button>
    </div>
  );
};

// 3. Quiz Component
interface QuizProps {
  questions: Question[];
  currentQuestionIndex: number;
  userAnswers: Record<number, string>;
  timeRemaining: number;
  onAnswer: (questionId: number, optionId: string) => void;
  onNext: () => void;
  onPrev: () => void;
  onSubmit: () => void;
  onJump: (index: number) => void;
}

const Quiz: React.FC<QuizProps> = ({ 
  questions, currentQuestionIndex, userAnswers, timeRemaining, 
  onAnswer, onNext, onPrev, onSubmit, onJump 
}) => {
  const currentQ = questions[currentQuestionIndex];
  const isAnswered = !!userAnswers[currentQ.id];
  const isLastQuestion = currentQuestionIndex === questions.length - 1;

  return (
    <div className="w-full max-w-4xl mx-auto">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row justify-between items-center bg-white p-4 rounded-xl shadow-sm border border-slate-200 mb-6 sticky top-4 z-10">
        <div className="mb-2 sm:mb-0">
          <span className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Question</span>
          <div className="text-2xl font-bold text-slate-800">
            {currentQuestionIndex + 1} <span className="text-lg text-slate-400 font-medium">/ {questions.length}</span>
          </div>
        </div>
        <Timer timeRemaining={timeRemaining} />
      </div>

      {/* Navigation Grid (Mobile Friendly) */}
      <div className="mb-6 flex flex-wrap gap-2 justify-center sm:justify-start">
        {questions.map((q, idx) => (
          <button
            key={q.id}
            onClick={() => onJump(idx)}
            className={`w-8 h-8 text-xs font-medium rounded-md transition-colors ${
              currentQuestionIndex === idx 
                ? 'bg-blue-600 text-white ring-2 ring-blue-300' 
                : userAnswers[q.id] 
                  ? 'bg-blue-100 text-blue-800 border border-blue-200' 
                  : 'bg-gray-100 text-gray-500 hover:bg-gray-200'
            }`}
          >
            {idx + 1}
          </button>
        ))}
      </div>

      {/* Question Card */}
      <div className="bg-white rounded-2xl shadow-lg border border-slate-100 overflow-hidden">
        <div className="p-6 sm:p-8 bg-slate-50 border-b border-slate-100">
          <h2 className="text-xl sm:text-2xl font-medium text-slate-800 leading-relaxed">
            {currentQ.text}
          </h2>
        </div>

        <div className="p-6 sm:p-8 space-y-4">
          {currentQ.options.map((option) => (
            <label 
              key={option.id}
              className={`flex items-start p-4 rounded-xl border-2 cursor-pointer transition-all duration-200 group ${
                userAnswers[currentQ.id] === option.id
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-slate-100 hover:border-blue-200 hover:bg-slate-50'
              }`}
            >
              <div className="flex items-center h-5">
                <input
                  type="radio"
                  name={`question-${currentQ.id}`}
                  value={option.id}
                  checked={userAnswers[currentQ.id] === option.id}
                  onChange={() => onAnswer(currentQ.id, option.id)}
                  className="w-5 h-5 text-blue-600 border-gray-300 focus:ring-blue-500"
                />
              </div>
              <div className="ml-3 text-base sm:text-lg text-slate-700 font-medium group-hover:text-slate-900">
                <span className="font-bold mr-2 uppercase text-slate-400 group-hover:text-blue-500">{option.id}.</span> {option.text}
              </div>
            </label>
          ))}
        </div>

        <div className="p-6 bg-slate-50 border-t border-slate-100 flex justify-between items-center">
          <button
            onClick={onPrev}
            disabled={currentQuestionIndex === 0}
            className={`px-6 py-2.5 rounded-lg font-medium text-slate-600 transition-colors ${
              currentQuestionIndex === 0 ? 'opacity-50 cursor-not-allowed' : 'hover:bg-slate-200 bg-white border border-slate-200 shadow-sm'
            }`}
          >
            Previous
          </button>

          {isLastQuestion ? (
            <button
              onClick={onSubmit}
              className="px-8 py-2.5 rounded-lg font-medium text-white bg-green-600 hover:bg-green-700 shadow-md hover:shadow-lg transition-all transform hover:-translate-y-0.5"
            >
              Submit Exam
            </button>
          ) : (
            <button
              onClick={onNext}
              className="px-8 py-2.5 rounded-lg font-medium text-white bg-blue-600 hover:bg-blue-700 shadow-md hover:shadow-lg transition-all transform hover:-translate-y-0.5"
            >
              Next
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

// 4. Result Component
const Result: React.FC<{ result: ExamResult; questions: Question[]; onRetry: () => void }> = ({ result, questions, onRetry }) => {
  const percentage = (result.score / result.totalQuestions) * 100;
  
  return (
    <div className="w-full max-w-4xl mx-auto space-y-8 animate-fade-in">
      {/* Score Card */}
      <div className="bg-white rounded-2xl shadow-lg border border-slate-100 overflow-hidden text-center p-8">
        {result.passed ? (
          <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <LucideCheckCircle className="w-10 h-10" />
          </div>
        ) : (
          <div className="w-20 h-20 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <LucideXCircle className="w-10 h-10" />
          </div>
        )}
        
        <h2 className="text-3xl font-bold text-slate-800 mb-2">
          {result.passed ? "Watsinze! (Congratulations!)" : "Watsinzwe (Failed)"}
        </h2>
        <p className="text-slate-500 mb-6">
          You scored {result.score} out of {result.totalQuestions} ({percentage}%)
        </p>
        
        <div className="flex justify-center gap-4">
           <button
            onClick={onRetry}
            className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700"
          >
            <LucideRotateCcw className="w-5 h-5 mr-2" />
            Ongera (Retry)
          </button>
        </div>
      </div>

      {/* Answer Review */}
      <div className="space-y-6">
        <h3 className="text-xl font-bold text-slate-800 px-2">Review Answers (Reba ibisubizo)</h3>
        {questions.map((q, index) => {
          const userAnswerId = result.answers[q.id];
          const isCorrect = userAnswerId === q.correctAnswerId;
          const skipped = !userAnswerId;

          return (
            <div key={q.id} className={`bg-white rounded-xl shadow-sm border p-6 ${isCorrect ? 'border-green-200' : 'border-red-200'}`}>
              <div className="flex gap-4">
                <div className="flex-shrink-0 mt-1">
                  {isCorrect ? (
                    <LucideCheckCircle className="w-6 h-6 text-green-500" />
                  ) : (
                    <LucideXCircle className="w-6 h-6 text-red-500" />
                  )}
                </div>
                <div className="flex-grow">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">Question {index + 1}</span>
                    {skipped && <span className="text-xs font-bold text-amber-500 flex items-center"><LucideAlertTriangle className="w-3 h-3 mr-1"/> Skipped</span>}
                  </div>
                  <p className="text-lg font-medium text-slate-800 mb-4">{q.text}</p>
                  
                  <div className="space-y-2">
                    {q.options.map((opt) => {
                      const isSelected = userAnswerId === opt.id;
                      const isActuallyCorrect = q.correctAnswerId === opt.id;
                      
                      let styleClass = "border-slate-100 text-slate-600";
                      if (isActuallyCorrect) styleClass = "border-green-500 bg-green-50 text-green-800 font-medium";
                      else if (isSelected && !isActuallyCorrect) styleClass = "border-red-500 bg-red-50 text-red-800";

                      return (
                        <div key={opt.id} className={`p-3 rounded-lg border flex justify-between items-center ${styleClass}`}>
                          <span><span className="uppercase font-bold mr-2">{opt.id}.</span> {opt.text}</span>
                          {isActuallyCorrect && <LucideCheckCircle className="w-4 h-4 text-green-600" />}
                          {isSelected && !isActuallyCorrect && <LucideXCircle className="w-4 h-4 text-red-600" />}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

// 5. Main App Logic
const App: React.FC = () => {
  const [view, setView] = useState<AppView>(AppView.HOME);
  const [examQuestions, setExamQuestions] = useState<Question[]>([]);
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<Record<number, string>>({});
  const [timeRemaining, setTimeRemaining] = useState(0);
  const [result, setResult] = useState<ExamResult | null>(null);

  const QUESTIONS_PER_EXAM = 20;
  const TIME_LIMIT_SECONDS = 20 * 60; // 20 minutes
  const PASS_MARK = 12;

  const startExam = useCallback(() => {
    // Randomize and pick questions
    const shuffled = shuffleArray(questionPool);
    const selected = shuffled.slice(0, Math.min(shuffled.length, QUESTIONS_PER_EXAM));
    
    setExamQuestions(selected);
    setCurrentQIndex(0);
    setUserAnswers({});
    setTimeRemaining(TIME_LIMIT_SECONDS);
    setResult(null);
    setView(AppView.EXAM);
  }, []);

  const handleAnswer = (qId: number, optionId: string) => {
    setUserAnswers(prev => ({ ...prev, [qId]: optionId }));
  };

  const submitExam = useCallback(() => {
    if (view !== AppView.EXAM) return;

    let correctCount = 0;
    examQuestions.forEach(q => {
      if (userAnswers[q.id] === q.correctAnswerId) {
        correctCount++;
      }
    });

    setResult({
      score: correctCount,
      totalQuestions: examQuestions.length,
      passed: correctCount >= PASS_MARK,
      timeTaken: TIME_LIMIT_SECONDS - timeRemaining,
      answers: userAnswers
    });
    
    setView(AppView.RESULT);
    window.scrollTo(0, 0);
  }, [examQuestions, userAnswers, timeRemaining, view]);

  // Timer Logic
  useEffect(() => {
    let timerId: ReturnType<typeof setInterval>;
    if (view === AppView.EXAM && timeRemaining > 0) {
      timerId = setInterval(() => {
        setTimeRemaining(prev => {
          if (prev <= 1) {
            clearInterval(timerId);
            submitExam();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timerId);
  }, [view, timeRemaining, submitExam]);

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 pb-12">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => setView(AppView.HOME)}>
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold">TR</div>
            <span className="font-bold text-xl tracking-tight text-slate-800 hidden sm:block">TrafficRules<span className="text-blue-600">Rwanda</span></span>
          </div>
          {view === AppView.EXAM && (
             <div className="text-xs font-mono bg-slate-100 px-2 py-1 rounded text-slate-500">
               In Progress
             </div>
          )}
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {view === AppView.HOME && <Home onStart={startExam} />}
        
        {view === AppView.EXAM && (
          <Quiz 
            questions={examQuestions}
            currentQuestionIndex={currentQIndex}
            userAnswers={userAnswers}
            timeRemaining={timeRemaining}
            onAnswer={handleAnswer}
            onNext={() => setCurrentQIndex(prev => Math.min(prev + 1, examQuestions.length - 1))}
            onPrev={() => setCurrentQIndex(prev => Math.max(prev - 1, 0))}
            onSubmit={submitExam}
            onJump={(idx) => setCurrentQIndex(idx)}
          />
        )}

        {view === AppView.RESULT && result && (
          <Result 
            result={result} 
            questions={examQuestions} 
            onRetry={startExam} 
          />
        )}
      </main>
      
      {/* Footer */}
      <footer className="border-t border-slate-200 mt-auto py-6 bg-white">
        <div className="max-w-7xl mx-auto px-4 text-center text-sm text-slate-500">
          <p>&copy; {new Date().getFullYear()} Traffic Rules Rwanda. Educational Purpose Only.</p>
        </div>
      </footer>
    </div>
  );
};

export default App;