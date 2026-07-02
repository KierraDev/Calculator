import { useState, useEffect } from 'react';
import { useCalculator } from './hooks/useCalculator';
import { History, X, Trash2, ArrowLeft } from 'lucide-react';
import './App.css';

export default function App() {
  const {
    expression,
    displayValue,
    history,
    inputDigit,
    inputDecimal,
    inputOperator,
    clear,
    deleteLast,
    toggleSign,
    inputPercent,
    calculate,
    loadHistoryItem,
    clearHistory
  } = useCalculator();

  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

  const playClickSound = () => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1400, ctx.currentTime);
      gain.gain.setValueAtTime(0.015, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.04);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.04);
    } catch (_) {}
  };

  const handleKeyPress = (action: () => void) => {
    playClickSound();
    action();
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key >= '0' && e.key <= '9') {
        handleKeyPress(() => inputDigit(e.key));
      } else if (e.key === '.') {
        handleKeyPress(() => inputDecimal());
      } else if (e.key === '+') {
        handleKeyPress(() => inputOperator('+'));
      } else if (e.key === '-') {
        handleKeyPress(() => inputOperator('−'));
      } else if (e.key === '*') {
        handleKeyPress(() => inputOperator('×'));
      } else if (e.key === '/') {
        handleKeyPress(() => inputOperator('÷'));
      } else if (e.key === 'Enter' || e.key === '=') {
        handleKeyPress(() => calculate());
      } else if (e.key === 'Backspace') {
        handleKeyPress(() => deleteLast());
      } else if (e.key === 'Escape') {
        handleKeyPress(() => clear());
      } else if (e.key === '%') {
        handleKeyPress(() => inputPercent());
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [inputDigit, inputDecimal, inputOperator, calculate, deleteLast, clear, inputPercent]);

  return (
    <div className="calc-wrapper">
      <div className="liquid-bg">
        <div className="liquid-blob"></div>
        <div className="liquid-blob"></div>
        <div className="liquid-blob"></div>
      </div>

      <main className="calc-chassis">
        <h1 className="sr-only">iOS 27 Liquid Glass Monochrome Calculator</h1>
        <header className="calc-header">
          <div className="calc-indicator">
            <span className="indicator-dot"></span>
          </div>
          <button 
            className="history-toggle-btn"
            onClick={() => handleKeyPress(() => setIsHistoryOpen(true))}
            aria-label="View history"
          >
            <History size={16} />
          </button>
        </header>

        <section className="calc-display">
          <div className="calc-display-expression">
            {expression || ' '}
          </div>
          <div className="calc-display-value-wrapper">
            <div className="calc-display-value">
              {displayValue}
            </div>
          </div>
        </section>

        <section className="calc-grid">
          <button className="calc-btn calc-btn-action" onClick={() => handleKeyPress(clear)}>AC</button>
          <button className="calc-btn calc-btn-action" onClick={() => handleKeyPress(deleteLast)} aria-label="Delete last digit">
            <ArrowLeft size={18} />
          </button>
          <button className="calc-btn calc-btn-action" onClick={() => handleKeyPress(inputPercent)}>%</button>
          <button className="calc-btn calc-btn-operator" onClick={() => handleKeyPress(() => inputOperator('÷'))}>÷</button>

          <button className="calc-btn" onClick={() => handleKeyPress(() => inputDigit('7'))}>7</button>
          <button className="calc-btn" onClick={() => handleKeyPress(() => inputDigit('8'))}>8</button>
          <button className="calc-btn" onClick={() => handleKeyPress(() => inputDigit('9'))}>9</button>
          <button className="calc-btn calc-btn-operator" onClick={() => handleKeyPress(() => inputOperator('×'))}>×</button>

          <button className="calc-btn" onClick={() => handleKeyPress(() => inputDigit('4'))}>4</button>
          <button className="calc-btn" onClick={() => handleKeyPress(() => inputDigit('5'))}>5</button>
          <button className="calc-btn" onClick={() => handleKeyPress(() => inputDigit('6'))}>6</button>
          <button className="calc-btn calc-btn-operator" onClick={() => handleKeyPress(() => inputOperator('−'))}>−</button>

          <button className="calc-btn" onClick={() => handleKeyPress(() => inputDigit('1'))}>1</button>
          <button className="calc-btn" onClick={() => handleKeyPress(() => inputDigit('2'))}>2</button>
          <button className="calc-btn" onClick={() => handleKeyPress(() => inputDigit('3'))}>3</button>
          <button className="calc-btn calc-btn-operator" onClick={() => handleKeyPress(() => inputOperator('+'))}>+</button>

          <button className="calc-btn calc-btn-action" onClick={() => handleKeyPress(toggleSign)}>±</button>
          <button className="calc-btn" onClick={() => handleKeyPress(() => inputDigit('0'))}>0</button>
          <button className="calc-btn" onClick={() => handleKeyPress(inputDecimal)}>.</button>
          <button className="calc-btn calc-btn-equals" onClick={() => handleKeyPress(calculate)}>=</button>
        </section>

        <div className={`history-panel ${isHistoryOpen ? 'open' : ''}`}>
          <div className="history-header">
            <h2 className="history-title">LOG.HISTORY</h2>
            <button 
              className="history-close-btn"
              onClick={() => handleKeyPress(() => setIsHistoryOpen(false))}
              aria-label="Close history"
            >
              <X size={16} />
            </button>
          </div>

          <div className="history-list">
            {history.length === 0 ? (
              <div className="history-empty">
                <span>NO LOGS RECORDED</span>
              </div>
            ) : (
              history.map(item => (
                <div 
                  key={item.id} 
                  className="history-item"
                  onClick={() => handleKeyPress(() => {
                    loadHistoryItem(item);
                    setIsHistoryOpen(false);
                  })}
                >
                  <div className="history-expr">{item.expression}</div>
                  <div className="history-res">{item.result}</div>
                </div>
              ))
            )}
          </div>

          {history.length > 0 && (
            <button 
              className="history-clear-btn"
              onClick={() => handleKeyPress(clearHistory)}
            >
              <Trash2 size={12} style={{ marginRight: 6, verticalAlign: 'middle' }} />
              CLEAR LOGS
            </button>
          )}
        </div>
      </main>
    </div>
  );
}
