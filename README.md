# AuraCalc — Premium Glassmorphic Calculator

AuraCalc is a feature-rich, high-performance, and visually stunning web calculator application. Built on **React 19**, **Vite 8**, and **TypeScript 6**, it leverages modern web design best practices (glassmorphic panels, mesh gradient backdrops, and fluent micro-animations) to deliver an outstanding user experience.

![AuraCalc Interface](public/screencapture.png)

## ✨ Key Features

- **Full Mathematical Logic Engine**: Supports addition, subtraction, multiplication, division, decimal input, percentage, and chain operations. Prevents typical floating-point precision bugs (e.g. `0.1 + 0.2 = 0.3`).
- **Tactile Click Sound Effects**: Synthesizes clean mechanical audio clicks on keypress using the native browser Web Audio API (toggleable).
- **Persistent Calculation History Log**: Stores your formulas and results in `localStorage`. Access them via a sliding side drawer panel and click past entries to reload them into the calculator.
- **Direct Memory Modifiers**: Rapidly adjust your current input by `+1` or `-1` using dedicated modifier keys.
- **Keyboard Support**: Fully accessible through your physical keyboard. Enter digits, standard operators, backspace, decimals, and evaluation with active feedback states mapped directly on the virtual keys.
- **Custom Aesthetic Themes**:
  - **Aurora Theme (Default)**: Deep midnight cosmic background with glowing indigo and neon violet accents.
  - **Obsidian Theme**: Sleek, luxurious charcoal dark mode featuring premium gold text and highlights.
  - **Minimalist Theme**: A clean, light-mode layout using subtle slate shadows and high contrast typography.

---

## 🎹 Keyboard Control Maps

| Physical Key | Calculator Action |
|:---|:---|
| `0` - `9` | Digits |
| `.` | Decimal Point |
| `+` | Addition |
| `-` | Subtraction |
| `*` | Multiplication |
| `/` | Division |
| `Enter` or `=` | Evaluate expression |
| `Backspace` | Backspace (delete last character) |
| `Escape` | Clear input / All Clear |
| `%` | Percentage |

---

## 🛠️ Setup & Installation

Follow these quick commands to spin up AuraCalc on your local environment:

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed.

### 1. Install Dependencies
```bash
npm install
```

### 2. Run Development Server
```bash
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser to experience AuraCalc.

### 3. Production Build
Compile and bundle a production release using:
```bash
npm run build
```

---

## 📐 Technologies Used

- **Framework**: React 19
- **Bundler**: Vite 8
- **Language**: TypeScript 6
- **Styling**: Vanilla CSS3
- **Icons**: Lucide React
