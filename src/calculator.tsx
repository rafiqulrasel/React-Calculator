import { useState, useEffect, useRef } from "react";
import { 
  Sun, 
  Moon, 
  Sparkles, 
  Volume2, 
  VolumeX, 
  History as HistoryIcon, 
  Delete, 
  X,
  RotateCcw
} from "lucide-react";
import "./calculator.css";

// Calculation History Interface
interface HistoryItem {
  id: string;
  expression: string;
  result: string;
}

const playClickSound = (enabled: boolean) => {
  if (!enabled) return;
  try {
    const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    
    osc.type = "sine";
    osc.frequency.setValueAtTime(900, ctx.currentTime);
    gain.gain.setValueAtTime(0.04, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.08);
    
    osc.start(ctx.currentTime);
    osc.stop(ctx.currentTime + 0.08);
  } catch (e) {
    console.warn("AudioContext failed to initialize:", e);
  }
};

const Calculator = () => {
  // --- States ---
  const [input, setInput] = useState<string>("0");
  const [previousValue, setPreviousValue] = useState<string | null>(null);
  const [operation, setOperation] = useState<string | null>(null);
  const [expression, setExpression] = useState<string>("");
  const [isShowingResult, setIsShowingResult] = useState<boolean>(false);
  
  // Theme & Audio Controls
  const [theme, setTheme] = useState<"aurora" | "obsidian" | "minimal">(() => {
    const saved = localStorage.getItem("auracalc_theme");
    return (saved as "aurora" | "obsidian" | "minimal") || "aurora";
  });
  
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => {
    const saved = localStorage.getItem("auracalc_sound");
    return saved !== "false";
  });
  
  // History panel controls
  const [history, setHistory] = useState<HistoryItem[]>(() => {
    const saved = localStorage.getItem("auracalc_history");
    return saved ? JSON.parse(saved) : [];
  });
  const [isHistoryOpen, setIsHistoryOpen] = useState<boolean>(false);
  
  // Keyboard visual simulator active button key identifier
  const [activeKey, setActiveKey] = useState<string | null>(null);

  // Reference to display elements for styling scaling
  const inputDisplayRef = useRef<HTMLInputElement>(null);

  // --- Theme Effect ---
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("auracalc_theme", theme);
  }, [theme]);

  // --- Sound Toggle persistence ---
  useEffect(() => {
    localStorage.setItem("auracalc_sound", soundEnabled.toString());
  }, [soundEnabled]);

  // --- Font Size Adjustment for Screen Overflow ---
  useEffect(() => {
    const el = inputDisplayRef.current;
    if (!el) return;
    
    const len = input.length;
    if (len > 12) {
      el.style.fontSize = "1.5rem";
    } else if (len > 8) {
      el.style.fontSize = "1.8rem";
    } else {
      el.style.fontSize = "2.2rem";
    }
  }, [input]);

  // --- Operations Helper ---
  const getOpSymbol = (op: string) => {
    switch (op) {
      case "/": return "÷";
      case "*": return "×";
      case "-": return "−";
      case "+": return "+";
      default: return op;
    }
  };

  const calculate = (a: number, b: number, op: string): number | string => {
    let result = 0;
    switch (op) {
      case "+":
        result = a + b;
        break;
      case "-":
        result = a - b;
        break;
      case "*":
        result = a * b;
        break;
      case "/":
        if (b === 0) {
          return "Error: Div by 0";
        }
        result = a / b;
        break;
      default:
        return b;
    }
    // Prevent float math precision bugs (0.1 + 0.2)
    return parseFloat(result.toFixed(10));
  };

  // --- Input handlers ---
  const handleDigit = (digit: string) => {
    playClickSound(soundEnabled);
    if (isShowingResult || input === "Error: Div by 0") {
      setInput(digit);
      setIsShowingResult(false);
    } else {
      setInput((prev) => (prev === "0" ? digit : prev + digit));
    }
  };

  const handleDecimal = () => {
    playClickSound(soundEnabled);
    if (isShowingResult || input === "Error: Div by 0") {
      setInput("0.");
      setIsShowingResult(false);
    } else {
      if (!input.includes(".")) {
        setInput((prev) => prev + ".");
      }
    }
  };

  const handleBackspace = () => {
    playClickSound(soundEnabled);
    if (isShowingResult || input === "Error: Div by 0") {
      setInput("0");
      setIsShowingResult(false);
    } else {
      setInput((prev) => {
        if (prev.length <= 1) return "0";
        return prev.slice(0, -1);
      });
    }
  };

  const handleClear = () => {
    playClickSound(soundEnabled);
    if (input !== "0" && !isShowingResult) {
      // Clear current buffer only
      setInput("0");
    } else {
      // All clear
      setInput("0");
      setPreviousValue(null);
      setOperation(null);
      setExpression("");
      setIsShowingResult(false);
    }
  };

  const handleOperator = (op: string) => {
    playClickSound(soundEnabled);
    if (input === "Error: Div by 0") return;

    const val = parseFloat(input);

    if (previousValue === null) {
      setPreviousValue(input);
      setOperation(op);
      setExpression(`${input} ${getOpSymbol(op)}`);
      setIsShowingResult(true);
    } else if (operation !== null && !isShowingResult) {
      const res = calculate(parseFloat(previousValue), val, operation);
      setPreviousValue(res.toString());
      setOperation(op);
      setExpression(`${res} ${getOpSymbol(op)}`);
      setInput(res.toString());
      setIsShowingResult(true);
    } else {
      // Just modify the current pending operator
      setOperation(op);
      setExpression(`${previousValue} ${getOpSymbol(op)}`);
    }
  };

  const handleEvaluate = () => {
    playClickSound(soundEnabled);
    if (previousValue === null || operation === null || isShowingResult) return;
    
    const first = parseFloat(previousValue);
    const second = parseFloat(input);
    const result = calculate(first, second, operation);
    
    const fullExpr = `${previousValue} ${getOpSymbol(operation)} ${input} =`;
    setExpression(fullExpr);
    setInput(result.toString());
    setPreviousValue(null);
    setOperation(null);
    setIsShowingResult(true);

    if (result !== "Error: Div by 0") {
      const newItem: HistoryItem = {
        id: Date.now().toString() + Math.random().toString(),
        expression: `${previousValue} ${getOpSymbol(operation)} ${input}`,
        result: result.toString()
      };
      const updatedHistory = [newItem, ...history].slice(0, 50);
      setHistory(updatedHistory);
      localStorage.setItem("auracalc_history", JSON.stringify(updatedHistory));
    }
  };

  const handleIncrement = (amount: number) => {
    playClickSound(soundEnabled);
    const val = parseFloat(input);
    if (isNaN(val)) return;
    const result = parseFloat((val + amount).toFixed(10));
    setInput(result.toString());
    setIsShowingResult(true);
  };

  const handlePercent = () => {
    playClickSound(soundEnabled);
    const val = parseFloat(input);
    if (isNaN(val)) return;
    const result = parseFloat((val / 100).toFixed(10));
    setInput(result.toString());
    setIsShowingResult(true);
  };

  // --- Keyboard Event Handling ---
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const key = e.key;
      
      // Prevent browser shortcuts for standard key hooks
      if (["/", "*", "-", "+", "Enter", "Backspace", "Escape"].includes(key)) {
        e.preventDefault();
      }

      // Simulate key pressed state
      setActiveKey(key);
      setTimeout(() => setActiveKey(null), 120);

      if (/[0-9]/.test(key)) {
        handleDigit(key);
      } else if (key === ".") {
        handleDecimal();
      } else if (key === "+") {
        handleOperator("+");
      } else if (key === "-") {
        handleOperator("-");
      } else if (key === "*") {
        handleOperator("*");
      } else if (key === "/") {
        handleOperator("/");
      } else if (key === "Enter" || key === "=") {
        handleEvaluate();
      } else if (key === "Backspace") {
        handleBackspace();
      } else if (key === "Escape") {
        handleClear();
      } else if (key === "%") {
        handlePercent();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [input, previousValue, operation, isShowingResult, soundEnabled, history]);

  // Load item from history drawer back into calculation flow
  const selectHistoryItem = (item: HistoryItem) => {
    playClickSound(soundEnabled);
    setInput(item.result);
    setExpression(`${item.expression} =`);
    setPreviousValue(null);
    setOperation(null);
    setIsShowingResult(true);
    setIsHistoryOpen(false);
  };

  const clearHistory = () => {
    playClickSound(soundEnabled);
    setHistory([]);
    localStorage.removeItem("auracalc_history");
  };

  return (
    <div className="calculator-wrapper">
      
      {/* Top Controls: theme, audio toggle, and history log drawer */}
      <header className="control-bar">
        <div className="theme-selector" role="radiogroup" aria-label="Calculator Theme">
          <button 
            onClick={() => { playClickSound(soundEnabled); setTheme("aurora"); }} 
            className={`theme-btn ${theme === "aurora" ? "active" : ""}`}
            title="Aurora Theme"
            aria-label="Aurora Theme"
          >
            <Sparkles size={14} />
          </button>
          <button 
            onClick={() => { playClickSound(soundEnabled); setTheme("obsidian"); }} 
            className={`theme-btn ${theme === "obsidian" ? "active" : ""}`}
            title="Obsidian Theme"
            aria-label="Obsidian Theme"
          >
            <Moon size={14} />
          </button>
          <button 
            onClick={() => { playClickSound(soundEnabled); setTheme("minimal"); }} 
            className={`theme-btn ${theme === "minimal" ? "active" : ""}`}
            title="Minimalist Theme"
            aria-label="Minimalist Theme"
          >
            <Sun size={14} />
          </button>
        </div>

        <div className="action-buttons">
          <button 
            onClick={() => setSoundEnabled(prev => !prev)} 
            className={`action-btn ${soundEnabled ? "active" : ""}`}
            title={soundEnabled ? "Mute Sounds" : "Unmute Sounds"}
            aria-label="Toggle Sounds"
          >
            {soundEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
          </button>
          <button 
            onClick={() => { playClickSound(soundEnabled); setIsHistoryOpen(true); }} 
            className="action-btn"
            title="View Calculation History"
            aria-label="Calculation History"
          >
            <HistoryIcon size={16} />
          </button>
        </div>
      </header>

      {/* Screen Area: Formula display and input displays */}
      <section className="calculator-screen" aria-live="polite">
        <div className="expression-display">
          {expression}
        </div>
        <input 
          ref={inputDisplayRef}
          value={input} 
          className="input-display" 
          type="text" 
          readOnly 
          aria-label="Result screen"
        />
      </section>

      {/* Main Grid buttons */}
      <main className="button-grid">
        {/* Row 1: Special control operations */}
        <button 
          onClick={() => handleIncrement(1)} 
          className="calc-btn special"
          aria-label="Add 1"
        >
          +1
        </button>
        <button 
          onClick={() => handleIncrement(-1)} 
          className="calc-btn special"
          aria-label="Subtract 1"
        >
          -1
        </button>
        <button 
          onClick={handlePercent} 
          className={`calc-btn special ${activeKey === "%" ? "simulate-active" : ""}`}
          aria-label="Percent"
        >
          %
        </button>
        <button 
          onClick={handleBackspace} 
          className={`calc-btn special ${activeKey === "Backspace" ? "simulate-active" : ""}`}
          aria-label="Backspace"
        >
          <Delete size={18} />
        </button>

        {/* Row 2: 7, 8, 9, division */}
        <button 
          onClick={() => handleDigit("7")} 
          className={`calc-btn number ${activeKey === "7" ? "simulate-active" : ""}`}
        >
          7
        </button>
        <button 
          onClick={() => handleDigit("8")} 
          className={`calc-btn number ${activeKey === "8" ? "simulate-active" : ""}`}
        >
          8
        </button>
        <button 
          onClick={() => handleDigit("9")} 
          className={`calc-btn number ${activeKey === "9" ? "simulate-active" : ""}`}
        >
          9
        </button>
        <button 
          onClick={() => handleOperator("/")} 
          className={`calc-btn operator ${activeKey === "/" ? "simulate-active" : ""}`}
          aria-label="Divide"
        >
          ÷
        </button>

        {/* Row 3: 4, 5, 6, multiplication */}
        <button 
          onClick={() => handleDigit("4")} 
          className={`calc-btn number ${activeKey === "4" ? "simulate-active" : ""}`}
        >
          4
        </button>
        <button 
          onClick={() => handleDigit("5")} 
          className={`calc-btn number ${activeKey === "5" ? "simulate-active" : ""}`}
        >
          5
        </button>
        <button 
          onClick={() => handleDigit("6")} 
          className={`calc-btn number ${activeKey === "6" ? "simulate-active" : ""}`}
        >
          6
        </button>
        <button 
          onClick={() => handleOperator("*")} 
          className={`calc-btn operator ${activeKey === "*" ? "simulate-active" : ""}`}
          aria-label="Multiply"
        >
          ×
        </button>

        {/* Row 4: 1, 2, 3, subtraction */}
        <button 
          onClick={() => handleDigit("1")} 
          className={`calc-btn number ${activeKey === "1" ? "simulate-active" : ""}`}
        >
          1
        </button>
        <button 
          onClick={() => handleDigit("2")} 
          className={`calc-btn number ${activeKey === "2" ? "simulate-active" : ""}`}
        >
          2
        </button>
        <button 
          onClick={() => handleDigit("3")} 
          className={`calc-btn number ${activeKey === "3" ? "simulate-active" : ""}`}
        >
          3
        </button>
        <button 
          onClick={() => handleOperator("-")} 
          className={`calc-btn operator ${activeKey === "-" ? "simulate-active" : ""}`}
          aria-label="Subtract"
        >
          −
        </button>

        {/* Row 5: C, 0, decimal, addition */}
        <button 
          onClick={handleClear} 
          className={`calc-btn clear ${activeKey === "Escape" ? "simulate-active" : ""}`}
          aria-label={input !== "0" && !isShowingResult ? "Clear current input" : "All Clear"}
        >
          {input !== "0" && !isShowingResult ? "C" : <RotateCcw size={16} />}
        </button>
        <button 
          onClick={() => handleDigit("0")} 
          className={`calc-btn number ${activeKey === "0" ? "simulate-active" : ""}`}
        >
          0
        </button>
        <button 
          onClick={handleDecimal} 
          className={`calc-btn number ${activeKey === "." ? "simulate-active" : ""}`}
        >
          .
        </button>
        <button 
          onClick={() => handleOperator("+")} 
          className={`calc-btn operator ${activeKey === "+" ? "simulate-active" : ""}`}
          aria-label="Add"
        >
          +
        </button>

        {/* Row 6: Wide Equal button */}
        <button 
          onClick={handleEvaluate} 
          className={`calc-btn equal ${activeKey === "Enter" || activeKey === "=" ? "simulate-active" : ""}`}
          aria-label="Evaluate"
        >
          =
        </button>
      </main>

      {/* History log drawer sliding overlay */}
      <aside className={`history-panel ${isHistoryOpen ? "open" : ""}`} aria-label="Calculation History Log">
        <header className="history-header">
          <h2 className="history-title">History Log</h2>
          <button 
            onClick={() => { playClickSound(soundEnabled); setIsHistoryOpen(false); }} 
            className="action-btn"
            title="Close Drawer"
            aria-label="Close Drawer"
          >
            <X size={16} />
          </button>
        </header>

        <div className="history-list">
          {history.length === 0 ? (
            <p className="no-history">No computations recorded yet</p>
          ) : (
            history.map((item) => (
              <article 
                key={item.id} 
                onClick={() => selectHistoryItem(item)} 
                className="history-item"
              >
                <div className="history-item-exp">{item.expression}</div>
                <div className="history-item-res">{item.result}</div>
              </article>
            ))
          )}
        </div>

        {history.length > 0 && (
          <button onClick={clearHistory} className="clear-history-btn">
            Clear History
          </button>
        )}
      </aside>

    </div>
  );
};

export default Calculator;