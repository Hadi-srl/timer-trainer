import React, { useState, useRef } from 'react';
import { Play, Square, RotateCcw } from 'lucide-react';

const TimingTrainer = () => {
  const [isRunning, setIsRunning] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [referenceTime, setReferenceTime] = useState(null);
  const [lastAttempt, setLastAttempt] = useState(null);
  const [feedback, setFeedback] = useState('');
  const [attempts, setAttempts] = useState([]);
  const intervalRef = useRef(null);
  const startTimeRef = useRef(null);

  const formatTime = (ms, limitDecimals = false) => {
    if (limitDecimals) {
      return (ms / 1000).toFixed(3) + 's';
    } else {
      const seconds = Math.floor(ms / 1000);
      const milliseconds = ms % 1000;
      return seconds + '.' + milliseconds.toString().padStart(3, '0') + 's';
    }
  };

  const startTimer = () => {
    setIsRunning(true);
    setFeedback('');
    startTimeRef.current = Date.now();
    
    intervalRef.current = setInterval(() => {
      setCurrentTime(Date.now() - startTimeRef.current);
    }, 10);
  };

  const stopTimer = () => {
    if (!isRunning) return;
    
    setIsRunning(false);
    clearInterval(intervalRef.current);
    
    const finalTime = Date.now() - startTimeRef.current;
    setCurrentTime(finalTime);
    setLastAttempt(finalTime);

    if (referenceTime === null) {
      setReferenceTime(finalTime);
      setFeedback('Reference time set! Next attempts will be compared to this.');
      setAttempts([{ time: finalTime, feedback: 'Reference' }]);
    } else {
      const lowerBound = referenceTime * 0.9;
      const upperBound = referenceTime * 1.1;
      
      let feedbackMessage = '';
      let feedbackType = '';
      
      if (finalTime < lowerBound) {
        feedbackMessage = 'Too Fast!';
        feedbackType = 'fast';
      } else if (finalTime > upperBound) {
        feedbackMessage = 'Too Slow!';
        feedbackType = 'slow';
      } else {
        feedbackMessage = 'Good!';
        feedbackType = 'good';
      }
      
      setFeedback(feedbackMessage);
      setAttempts(prev => [...prev, { time: finalTime, feedback: feedbackMessage, type: feedbackType }]);
    }
  };

  const reset = () => {
    setIsRunning(false);
    setCurrentTime(0);
    setReferenceTime(null);
    setLastAttempt(null);
    setFeedback('');
    setAttempts([]);
    clearInterval(intervalRef.current);
  };

  const getFeedbackColor = () => {
    if (feedback.includes('Too Fast')) return 'text-orange-600';
    if (feedback.includes('Too Slow')) return 'text-red-600';
    if (feedback.includes('Good')) return 'text-green-600';
    return 'text-blue-600';
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white p-8">
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold text-center mb-8">Timing Consistency Trainer</h1>
        
        <div className="bg-gray-800 rounded-lg p-8 mb-6 text-center">
          <div className="text-6xl font-mono mb-4 text-blue-400">
            {formatTime(currentTime)}
          </div>
          
          <div className="flex justify-center gap-4 mb-6">
            {!isRunning ? (
              <button
                onClick={startTimer}
                className="flex items-center gap-4 bg-green-600 hover:bg-green-700 px-12 py-6 rounded-lg font-semibold transition-colors text-2xl"
              >
                <Play size={32} />
                Start
              </button>
            ) : (
              <button
                onClick={stopTimer}
                className="flex items-center gap-4 bg-red-600 hover:bg-red-700 px-12 py-6 rounded-lg font-semibold transition-colors text-2xl"
              >
                <Square size={32} />
                Stop
              </button>
            )}
            
            <button
              onClick={reset}
              className="flex items-center gap-1 bg-blue-700 hover:bg-blue-800 px-3 py-2 rounded-lg font-semibold transition-colors text-sm"
            >
              <RotateCcw size={16} />
              Reset all
            </button>
          </div>
          
          {feedback && (
            <div className={'text-4xl font-bold ' + getFeedbackColor()}>
              {feedback}
            </div>
          )}
        </div>

        {referenceTime && (
          <div className="bg-gray-800 rounded-lg p-4 mb-6">
            <h2 className="text-lg font-semibold mb-2">Reference Information</h2>
            <div className="flex justify-center items-center gap-6 text-sm">
              <div className="text-center">
                <div className="text-xs text-gray-400 mb-1">Too Fast</div>
                <div className="font-mono text-orange-400">{formatTime(referenceTime * 0.9, true)}</div>
              </div>
              <div className="text-center">
                <div className="text-xs text-gray-400 mb-1">Reference</div>
                <div className="font-mono text-blue-400 font-semibold">{formatTime(referenceTime)}</div>
              </div>
              <div className="text-center">
                <div className="text-xs text-gray-400 mb-1">Too Slow</div>
                <div className="font-mono text-red-400">{formatTime(referenceTime * 1.1, true)}</div>
              </div>
            </div>
          </div>
        )}

        {attempts.length > 0 && (
          <div className="bg-gray-800 rounded-lg p-6">
            <h2 className="text-xl font-semibold mb-3">Attempts History</h2>
            <div className="space-y-2">
              {attempts.map((attempt, index) => (
                <div key={index} className="flex justify-between items-center p-3 bg-gray-700 rounded">
                  <span className="font-mono">{formatTime(attempt.time)}</span>
                  <span className={'font-semibold ' + (
                    attempt.type === 'fast' ? 'text-orange-400' :
                    attempt.type === 'slow' ? 'text-red-400' :
                    attempt.type === 'good' ? 'text-green-400' :
                    'text-blue-400'
                  )}>
                    {attempt.feedback}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="bg-gray-800 rounded-lg p-6 mt-6">
          <h2 className="text-lg font-semibold mb-2">How to Use</h2>
          <ul className="text-sm text-gray-300 space-y-1">
            <li>1. Click Start to begin timing</li>
            <li>2. Click Stop when ready - your first time becomes the reference</li>
            <li>3. Subsequent attempts will be compared to your reference time</li>
            <li>4. Try to stay within ±10% of your reference time</li>
            <li>5. Use Reset to clear everything and start over</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default TimingTrainer;