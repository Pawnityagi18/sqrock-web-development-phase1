const { useState, useEffect, useMemo, useRef } = React;

const EXAMS_DATA = [
  {
    id: 'web-dev-101',
    title: 'Frontend Web Development & React Masterclass',
    subject: 'Web Development',
    durationMinutes: 10,
    passingScore: 70,
    difficulty: 'Medium',
    icon: 'fa-code',
    questions: [
      {
        id: 1,
        question: 'Which HTML5 element is used to encapsulate content that is self-contained and independently distributable?',
        options: ['<section>', '<article>', '<div>', '<aside>'],
        correct: 1,
        explanation: '<article> is used for self-contained compositions intended to be independently reusable (e.g. a blog post or news story).'
      },
      {
        id: 2,
        question: 'In CSS Grid Layout, which property sets the size of explicit grid column tracks?',
        options: ['grid-template-rows', 'grid-column-gap', 'grid-template-columns', 'grid-auto-flow'],
        correct: 2,
        explanation: 'grid-template-columns defines the track names and sizing functions of grid columns.'
      },
      {
        id: 3,
        question: 'What React hook is used to perform side effects in functional components?',
        options: ['useState', 'useEffect', 'useMemo', 'useContext'],
        correct: 1,
        explanation: 'useEffect handles side effects such as fetching data, DOM subscriptions, or timer setups.'
      },
      {
        id: 4,
        question: 'What is the purpose of the key prop when rendering lists in React?',
        options: ['To style list items', 'To help React identify which items have changed, added, or removed', 'To set CSS z-index', 'To specify keyframe animations'],
        correct: 1,
        explanation: 'Keys give elements a stable identity, allowing React to optimize reconciliation during updates.'
      },
      {
        id: 5,
        question: 'Which method transforms a JavaScript object into a JSON string?',
        options: ['JSON.parse()', 'JSON.stringify()', 'Object.toJSON()', 'String.fromObject()'],
        correct: 1,
        explanation: 'JSON.stringify() serializes a JavaScript value to a JSON-formatted string.'
      }
    ]
  },
  {
    id: 'js-advanced',
    title: 'JavaScript & ES6+ Core Principles',
    subject: 'JavaScript',
    durationMinutes: 15,
    passingScore: 80,
    difficulty: 'Hard',
    icon: 'fa-brands fa-js',
    questions: [
      {
        id: 1,
        question: 'What is the output of typeof NaN in JavaScript?',
        options: ['"undefined"', '"number"', '"NaN"', '"object"'],
        correct: 1,
        explanation: 'In JavaScript, NaN stands for "Not-a-Number", but its data type is officially "number".'
      },
      {
        id: 2,
        question: 'Which ES6 feature provides a concise syntax to extract values from arrays or objects into distinct variables?',
        options: ['Destructuring assignment', 'Spread operator', 'Rest parameters', 'Template literals'],
        correct: 0,
        explanation: 'Destructuring assignment allows unpacking values from arrays or properties from objects into variables.'
      },
      {
        id: 3,
        question: 'What does a Promise object in JavaScript represent?',
        options: ['A synchronous function call', 'The eventual completion or failure of an asynchronous operation', 'A global variable container', 'A database connection'],
        correct: 1,
        explanation: 'Promises represent the eventual result of an asynchronous computation.'
      }
    ]
  },
  {
    id: 'python-ds',
    title: 'Python Programming & Data Structures',
    subject: 'Python',
    durationMinutes: 8,
    passingScore: 60,
    difficulty: 'Easy',
    icon: 'fa-brands fa-python',
    questions: [
      {
        id: 1,
        question: 'Which of the following data types in Python is immutable?',
        options: ['List', 'Dictionary', 'Tuple', 'Set'],
        correct: 2,
        explanation: 'Tuples are immutable sequence types in Python; their elements cannot be modified after creation.'
      },
      {
        id: 2,
        question: 'What keyword is used to define a function in Python?',
        options: ['function', 'def', 'func', 'define'],
        correct: 1,
        explanation: 'The def keyword begins a function definition in Python.'
      }
    ]
  }
];

function App() {
  const [theme, setTheme] = useState(localStorage.getItem('ec_theme') || 'dark');
  const [activeTab, setActiveTab] = useState('exams'); // 'exams', 'history', 'leaderboard', 'admin'
  const [selectedExam, setSelectedExam] = useState(null);
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState({}); // { [questionId]: optionIndex }
  const [flaggedQuestions, setFlaggedQuestions] = useState({}); // { [questionId]: boolean }
  const [examState, setExamState] = useState('idle'); // 'idle', 'in_progress', 'submitted'
  const [timeLeft, setTimeLeft] = useState(0);
  const [results, setResults] = useState(null);

  const [history, setHistory] = useState(() => {
    const saved = localStorage.getItem('ec_history');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('ec_theme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('ec_history', JSON.stringify(history));
  }, [history]);

  // Timer countdown hook
  useEffect(() => {
    let timer;
    if (examState === 'in_progress' && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            clearInterval(timer);
            handleSubmitExam();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [examState, timeLeft]);

  const toggleTheme = () => setTheme(prev => prev === 'dark' ? 'light' : 'dark');

  const handleStartExam = (exam) => {
    setSelectedExam(exam);
    setCurrentQIndex(0);
    setUserAnswers({});
    setFlaggedQuestions({});
    setTimeLeft(exam.durationMinutes * 60);
    setExamState('in_progress');
    setResults(null);
  };

  const handleSelectOption = (qId, optionIdx) => {
    setUserAnswers(prev => ({ ...prev, [qId]: optionIdx }));
  };

  const toggleFlagQuestion = (qId) => {
    setFlaggedQuestions(prev => ({ ...prev, [qId]: !prev[qId] }));
  };

  const handleSubmitExam = () => {
    if (!selectedExam) return;
    let correctCount = 0;
    const details = selectedExam.questions.map(q => {
      const userChoice = userAnswers[q.id];
      const isCorrect = userChoice === q.correct;
      if (isCorrect) correctCount++;
      return {
        questionId: q.id,
        userChoice,
        correctChoice: q.correct,
        isCorrect
      };
    });

    const percentage = Math.round((correctCount / selectedExam.questions.length) * 100);
    const passed = percentage >= selectedExam.passingScore;

    const resultObj = {
      id: 'RESULT-' + Date.now(),
      examTitle: selectedExam.title,
      date: new Date().toLocaleDateString(),
      totalQuestions: selectedExam.questions.length,
      correctCount,
      percentage,
      passed,
      details
    };

    setResults(resultObj);
    setExamState('submitted');
    setHistory([resultObj, ...history]);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="app">
      {/* Navigation */}
      <nav className="navbar">
        <div className="container nav-container">
          <a href="#" className="brand-logo" onClick={() => { setExamState('idle'); setActiveTab('exams'); }}>
            <i className="fa-solid fa-graduation-cap"></i> ExamCraft
          </a>
          {examState !== 'in_progress' && (
            <ul className="nav-links">
              <li><span className={`nav-item ${activeTab === 'exams' ? 'active' : ''}`} onClick={() => setActiveTab('exams')}>Available Exams</span></li>
              <li><span className={`nav-item ${activeTab === 'history' ? 'active' : ''}`} onClick={() => setActiveTab('history')}>Exam History</span></li>
              <li><span className={`nav-item ${activeTab === 'leaderboard' ? 'active' : ''}`} onClick={() => setActiveTab('leaderboard')}>Leaderboard</span></li>
            </ul>
          )}
          <div className="nav-actions">
            <button className="btn-icon" onClick={toggleTheme} title="Toggle Theme">
              <i className={`fa-solid ${theme === 'dark' ? 'fa-sun' : 'fa-moon'}`}></i>
            </button>
          </div>
        </div>
      </nav>

      {/* Main Container */}
      <div className="container">
        {/* Exams Catalog View */}
        {examState === 'idle' && activeTab === 'exams' && (
          <div style={{ padding: '3rem 0' }}>
            <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
              <h1 style={{ fontSize: '3rem', fontWeight: '800' }}>Online Assessment Portal</h1>
              <p style={{ color: 'var(--text-secondary)', fontSize: '1.15rem' }}>
                Test your knowledge with timed multiple-choice assessments & instant automated scoring.
              </p>
            </div>

            <div className="grid-cards">
              {EXAMS_DATA.map(exam => (
                <div key={exam.id} className="exam-card glass">
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
                      <i className={`fa-solid ${exam.icon}`} style={{ fontSize: '2rem', color: 'var(--accent-cyan)' }}></i>
                      <span className={`badge badge-${exam.difficulty.toLowerCase()}`}>{exam.difficulty}</span>
                    </div>
                    <h3 style={{ fontSize: '1.25rem', marginBottom: '0.5rem' }}>{exam.title}</h3>
                    <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
                      Subject: <strong>{exam.subject}</strong>
                    </p>
                  </div>

                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '1.25rem', borderTop: '1px solid var(--border-color)', paddingTop: '1rem' }}>
                      <span><i className="fa-solid fa-clock"></i> {exam.durationMinutes} mins</span>
                      <span><i className="fa-solid fa-circle-question"></i> {exam.questions.length} Questions</span>
                      <span><i className="fa-solid fa-trophy"></i> {exam.passingScore}% Pass</span>
                    </div>
                    <button className="btn btn-cyan" style={{ width: '100%', justifyContent: 'center' }} onClick={() => handleStartExam(exam)}>
                      Start Assessment <i className="fa-solid fa-play"></i>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Active Exam Interface */}
        {examState === 'in_progress' && selectedExam && (
          <div className="exam-layout">
            {/* Question Panel */}
            <div className="question-box glass">
              <div className="question-header">
                <div>
                  <span style={{ fontSize: '0.85rem', color: 'var(--accent-cyan)', fontWeight: '700' }}>
                    QUESTION {currentQIndex + 1} OF {selectedExam.questions.length}
                  </span>
                  <h3 style={{ fontSize: '1.1rem' }}>{selectedExam.title}</h3>
                </div>
                <div className="timer-badge">
                  <i className="fa-solid fa-stopwatch"></i> {formatTime(timeLeft)}
                </div>
              </div>

              {(() => {
                const q = selectedExam.questions[currentQIndex];
                return (
                  <div>
                    <h2 className="question-title">{q.question}</h2>
                    <div className="options-list">
                      {q.options.map((opt, idx) => (
                        <div 
                          key={idx} 
                          className={`option-card ${userAnswers[q.id] === idx ? 'selected' : ''}`}
                          onClick={() => handleSelectOption(q.id, idx)}
                        >
                          <span className="option-letter">{String.fromCharCode(65 + idx)}</span>
                          <span>{opt}</span>
                        </div>
                      ))}
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <button 
                        className="btn btn-secondary" 
                        disabled={currentQIndex === 0} 
                        onClick={() => setCurrentQIndex(prev => prev - 1)}
                      >
                        <i className="fa-solid fa-chevron-left"></i> Previous
                      </button>

                      <button 
                        className="btn btn-secondary"
                        onClick={() => toggleFlagQuestion(q.id)}
                      >
                        <i className="fa-solid fa-flag" style={{ color: flaggedQuestions[q.id] ? 'var(--warning)' : 'inherit' }}></i> 
                        {flaggedQuestions[q.id] ? 'Flagged' : 'Flag for Review'}
                      </button>

                      {currentQIndex < selectedExam.questions.length - 1 ? (
                        <button className="btn btn-cyan" onClick={() => setCurrentQIndex(prev => prev + 1)}>
                          Next <i className="fa-solid fa-chevron-right"></i>
                        </button>
                      ) : (
                        <button className="btn btn-cyan" onClick={handleSubmitExam}>
                          Submit Exam <i className="fa-solid fa-check"></i>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })()}
            </div>

            {/* Sidebar Navigation Palette */}
            <div className="palette-sidebar glass">
              <h4 style={{ marginBottom: '1rem' }}>Question Navigator</h4>
              <div className="palette-grid">
                {selectedExam.questions.map((q, idx) => {
                  const isCurrent = idx === currentQIndex;
                  const isAnswered = userAnswers[q.id] !== undefined;
                  const isFlagged = flaggedQuestions[q.id];

                  let statusClass = '';
                  if (isCurrent) statusClass += ' current';
                  if (isAnswered) statusClass += ' answered';
                  if (isFlagged) statusClass += ' flagged';

                  return (
                    <button 
                      key={q.id} 
                      className={`palette-num ${statusClass}`}
                      onClick={() => setCurrentQIndex(idx)}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>

              <div style={{ marginTop: '2rem', display: 'flex', flexDirection: 'column', gap: '0.75rem', fontSize: '0.85rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span style={{ width: '12px', height: '12px', borderRadius: '3px', background: 'var(--success)' }}></span> Answered
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span style={{ width: '12px', height: '12px', borderRadius: '3px', background: 'var(--warning)' }}></span> Flagged for Review
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <span style={{ width: '12px', height: '12px', borderRadius: '3px', background: 'var(--bg-surface)', border: '1px solid var(--border-color)' }}></span> Unanswered
                </div>
              </div>

              <button className="btn btn-cyan" style={{ width: '100%', marginTop: '2rem', justifyContent: 'center' }} onClick={handleSubmitExam}>
                Finish & Submit
              </button>
            </div>
          </div>
        )}

        {/* Results View */}
        {examState === 'submitted' && results && (
          <div className="result-card glass">
            <i className={`fa-solid ${results.passed ? 'fa-award' : 'fa-circle-xmark'}`} style={{ fontSize: '4rem', color: results.passed ? 'var(--success)' : 'var(--danger)' }}></i>
            <h1 style={{ marginTop: '1rem' }}>{results.passed ? 'Congratulations! Passed' : 'Assessment Failed'}</h1>
            <p style={{ color: 'var(--text-secondary)' }}>Exam: {results.examTitle}</p>

            <div className="score-circle">
              <span className="score-number">{results.percentage}%</span>
              <span className="score-total">{results.correctCount} / {results.totalQuestions} Correct</span>
            </div>

            <div style={{ display: 'flex', justifyContent: 'center', gap: '2rem', margin: '2rem 0' }}>
              <button className="btn btn-cyan" onClick={() => { setExamState('idle'); setActiveTab('exams'); }}>
                Back to Exams Catalog
              </button>
            </div>

            {/* Answer Breakdown Review */}
            <div style={{ textAlign: 'left', borderTop: '1px solid var(--border-color)', paddingTop: '2rem' }}>
              <h3 style={{ marginBottom: '1.5rem' }}>Answer Review & Explanations</h3>
              {selectedExam.questions.map((q, idx) => {
                const detail = results.details.find(d => d.questionId === q.id);
                return (
                  <div key={q.id} style={{ background: 'var(--bg-surface)', padding: '1.25rem', borderRadius: '12px', marginBottom: '1rem', border: '1px solid var(--border-color)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: '700', marginBottom: '0.5rem' }}>
                      <span>Q{idx + 1}. {q.question}</span>
                      <span style={{ color: detail.isCorrect ? 'var(--success)' : 'var(--danger)' }}>
                        {detail.isCorrect ? '✓ Correct' : '✗ Incorrect'}
                      </span>
                    </div>
                    <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                      <strong>Your Answer:</strong> {detail.userChoice !== undefined ? q.options[detail.userChoice] : 'Not Answered'}
                    </p>
                    <p style={{ fontSize: '0.9rem', color: 'var(--success)' }}>
                      <strong>Correct Answer:</strong> {q.options[q.correct]}
                    </p>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.5rem', fontStyle: 'italic' }}>
                      Explanation: {q.explanation}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* History Tab */}
        {examState === 'idle' && activeTab === 'history' && (
          <div style={{ padding: '3rem 0' }}>
            <h2>Your Examination History</h2>
            <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem' }}>Log of past digital quiz attempts & results</p>

            {history.length === 0 ? (
              <div className="glass" style={{ padding: '3rem', textAlign: 'center' }}>
                <i className="fa-solid fa-clock-rotate-left" style={{ fontSize: '3rem', color: 'var(--text-muted)', marginBottom: '1rem' }}></i>
                <h3>No exam history available</h3>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                {history.map(item => (
                  <div key={item.id} className="glass" style={{ padding: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <h3 style={{ fontSize: '1.1rem' }}>{item.examTitle}</h3>
                      <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Date: {item.date}</span>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <span style={{ fontSize: '1.5rem', fontWeight: '800', color: item.passed ? 'var(--success)' : 'var(--danger)' }}>
                        {item.percentage}%
                      </span>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                        {item.correctCount} / {item.totalQuestions} Score
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(<App />);
