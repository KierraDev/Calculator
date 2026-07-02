import { useState } from 'react';

export interface HistoryItem {
  id: string;
  expression: string;
  result: string;
}

export const useCalculator = () => {
  const [expression, setExpression] = useState('');
  const [displayValue, setDisplayValue] = useState('0');
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [isFinished, setIsFinished] = useState(false);

  const inputDigit = (digit: string) => {
    if (isFinished) {
      setDisplayValue(digit);
      setExpression(digit);
      setIsFinished(false);
      return;
    }
    if (displayValue === '0') {
      setDisplayValue(digit);
      setExpression(expression === '0' || expression === '' ? digit : expression + digit);
    } else {
      setDisplayValue(displayValue + digit);
      setExpression(expression + digit);
    }
  };

  const inputDecimal = () => {
    if (isFinished) {
      setDisplayValue('0.');
      setExpression('0.');
      setIsFinished(false);
      return;
    }
    if (!displayValue.includes('.')) {
      setDisplayValue(displayValue + '.');
      setExpression((expression === '' ? '0' : expression) + '.');
    }
  };

  const inputOperator = (op: string) => {
    setIsFinished(false);
    const trimmed = expression.trim();
    if (!trimmed) {
      if (displayValue !== '0') {
        setExpression(displayValue + ' ' + op + ' ');
      }
      return;
    }
    const lastChar = trimmed.slice(-1);
    const isLastCharOperator = ['+', '−', '×', '÷'].includes(lastChar);

    if (isLastCharOperator) {
      setExpression(trimmed.slice(0, -1) + op + ' ');
    } else {
      setExpression(trimmed + ' ' + op + ' ');
    }
    setDisplayValue('0');
  };

  const clear = () => {
    setDisplayValue('0');
    setExpression('');
    setIsFinished(false);
  };

  const deleteLast = () => {
    if (isFinished) {
      clear();
      return;
    }
    if (expression.length > 0) {
      let newExpr = expression;
      if (newExpr.endsWith(' ')) {
        newExpr = newExpr.trim().slice(0, -1);
      } else {
        newExpr = newExpr.slice(0, -1);
      }
      setExpression(newExpr);

      const tokens = newExpr.trim().split(' ');
      const lastToken = tokens[tokens.length - 1];
      if (lastToken && !['+', '−', '×', '÷'].includes(lastToken)) {
        setDisplayValue(lastToken);
      } else {
        setDisplayValue('0');
      }
    } else {
      setDisplayValue('0');
    }
  };

  const toggleSign = () => {
    if (displayValue === '0' || isFinished) return;
    const num = parseFloat(displayValue);
    if (isNaN(num)) return;
    const negated = (-num).toString();
    setDisplayValue(negated);
    
    const lastIdx = expression.lastIndexOf(displayValue);
    if (lastIdx !== -1) {
      setExpression(expression.slice(0, lastIdx) + negated);
    }
  };

  const inputPercent = () => {
    if (displayValue === '0' || isFinished) return;
    const num = parseFloat(displayValue);
    if (isNaN(num)) return;
    const percentVal = (num / 100).toString();
    setDisplayValue(percentVal);

    const lastIdx = expression.lastIndexOf(displayValue);
    if (lastIdx !== -1) {
      setExpression(expression.slice(0, lastIdx) + percentVal);
    }
  };

  const calculate = () => {
    const trimmed = expression.trim();
    if (!trimmed) return;
    
    const lastChar = trimmed.slice(-1);
    if (['+', '−', '×', '÷'].includes(lastChar)) return;

    try {
      const cleanExpr = trimmed
        .replace(/×/g, '*')
        .replace(/÷/g, '/')
        .replace(/−/g, '-');

      if (!/^[0-9.+\-*/\s()]+$/.test(cleanExpr)) {
        throw new Error('Invalid input');
      }

      const evalResult = new Function(`return (${cleanExpr})`)();
      if (evalResult === undefined || isNaN(evalResult) || !isFinite(evalResult)) {
        throw new Error('Error');
      }
      
      const resultStr = Number(evalResult.toFixed(10)).toString();
      
      setHistory(prev => [
        { id: Date.now().toString() + Math.random().toString(36).substr(2, 5), expression: trimmed, result: resultStr },
        ...prev
      ]);
      setDisplayValue(resultStr);
      setExpression(resultStr);
      setIsFinished(true);
    } catch (e) {
      setDisplayValue('Error');
      setIsFinished(true);
    }
  };

  const loadHistoryItem = (item: HistoryItem) => {
    setExpression(item.expression);
    setDisplayValue(item.result);
    setIsFinished(false);
  };

  const clearHistory = () => {
    setHistory([]);
  };

  return {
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
  };
};
