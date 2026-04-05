import React from 'react';
import { Delete, Calendar } from 'lucide-react';
import { isToday, format } from 'date-fns';
import { zhCN } from 'date-fns/locale';
import { cn } from '../lib/utils';
import { motion } from 'motion/react';

interface CalculatorKeypadProps {
  value: string;
  onChange: (value: string) => void;
  onConfirm: () => void;
  date: Date;
  onOpenDatePicker: () => void;
}

export const CalculatorKeypad: React.FC<CalculatorKeypadProps> = ({ 
  value, 
  onChange, 
  onConfirm,
  date,
  onOpenDatePicker
}) => {
  const handleKeyClick = (key: string) => {
    if (key === 'C') {
      onChange('');
    } else if (key === 'DEL') {
      onChange(value.slice(0, -1));
    } else if (key === '=') {
      try {
        let cleanValue = value.trim();
        while (cleanValue && ['+', '-', '*', '/'].includes(cleanValue.slice(-1))) {
          cleanValue = cleanValue.slice(0, -1);
        }
        if (!cleanValue) return;

        if (/^[0-9+\-*/.]*$/.test(cleanValue)) {
          // eslint-disable-next-line no-eval
          const result = eval(cleanValue);
          if (Number.isFinite(result)) {
            onChange(String(Number(result.toFixed(2))));
          }
        }
      } catch (e) {
        // Ignore
      }
    } else if (key === 'DATE') {
      onOpenDatePicker();
    } else {
      const lastChar = value.slice(-1);
      const isOperator = ['+', '-', '*', '/'].includes(key);
      const isLastOperator = ['+', '-', '*', '/'].includes(lastChar);
      
      if (isOperator && isLastOperator) {
        onChange(value.slice(0, -1) + key);
      } else {
        onChange(value + key);
      }
    }
  };

  const hasOperator = ['+', '-', '*', '/'].some(op => value.includes(op));

  const KeyButton = ({ 
    children, 
    onClick, 
    className, 
    variant = 'default' 
  }: { 
    children: React.ReactNode, 
    onClick: () => void, 
    className?: string,
    variant?: 'default' | 'action' | 'confirm'
  }) => (
    <motion.button
      whileTap={{ scale: 0.95 }}
      type="button"
      onClick={onClick}
      className={cn(
        "h-16 flex items-center justify-center text-xl font-medium border-r border-b border-slate-100 transition-colors active:bg-slate-50",
        variant === 'default' && "bg-white text-slate-800",
        variant === 'action' && "bg-white text-slate-800 font-bold",
        variant === 'confirm' && "bg-primary text-white border-none font-bold",
        className
      )}
    >
      {children}
    </motion.button>
  );

  return (
    <div className="grid grid-cols-4 border-l border-t border-slate-100">
      {/* Row 1 */}
      <KeyButton onClick={() => handleKeyClick('7')}>7</KeyButton>
      <KeyButton onClick={() => handleKeyClick('8')}>8</KeyButton>
      <KeyButton onClick={() => handleKeyClick('9')}>9</KeyButton>
      <KeyButton onClick={() => handleKeyClick('DATE')} className="text-sm">
        <Calendar size={20} className={cn(!isToday(date) && "text-primary")} />
      </KeyButton>

      {/* Row 2 */}
      <KeyButton onClick={() => handleKeyClick('4')}>4</KeyButton>
      <KeyButton onClick={() => handleKeyClick('5')}>5</KeyButton>
      <KeyButton onClick={() => handleKeyClick('6')}>6</KeyButton>
      <KeyButton onClick={() => handleKeyClick('+')}>+</KeyButton>

      {/* Row 3 */}
      <KeyButton onClick={() => handleKeyClick('1')}>1</KeyButton>
      <KeyButton onClick={() => handleKeyClick('2')}>2</KeyButton>
      <KeyButton onClick={() => handleKeyClick('3')}>3</KeyButton>
      <KeyButton onClick={() => handleKeyClick('-')}>-</KeyButton>

      {/* Row 4 */}
      <KeyButton onClick={() => handleKeyClick('.')}>.</KeyButton>
      <KeyButton onClick={() => handleKeyClick('0')}>0</KeyButton>
      <KeyButton onClick={() => handleKeyClick('DEL')}>
        <Delete size={22} />
      </KeyButton>
      {hasOperator ? (
        <KeyButton onClick={() => handleKeyClick('=')} variant="confirm">
          =
        </KeyButton>
      ) : (
        <KeyButton onClick={onConfirm} variant="confirm">
          确认
        </KeyButton>
      )}
    </div>
  );
};
