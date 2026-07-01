import Calculator from "./calculator.tsx";
import "./index.css";

function App() {
  return (
    <div className="app-container">
      <header className="app-header">
        <div className="logo-group">
          <div className="logo-glow"></div>
          <span className="logo-icon">✨</span>
          <h1 className="logo-title">Rafiqul <span>CALC</span></h1>
        </div>
        <p className="subtitle">Premium Glassmorphic Calculation Workspace</p>
      </header>

      <main className="app-main">
        <Calculator />
      </main>

      <footer className="app-footer">
        <div className="footer-links">
          <span className="badge">React 19</span>
          <span className="badge">Vite 8</span>
          <span className="badge">TypeScript 6</span>
        </div>
        <p className="footer-text">
          Crafted with visual excellence & mechanical precision.
        </p>
      </footer>
    </div>
  );
}

export default App;
