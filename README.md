# Digital Logic Simulator

[![Live Demo](https://img.shields.io/badge/Live%20Demo-digital--logic--simulator--pi.vercel.app-10b981?style=for-the-badge&logo=vercel)](https://digital-logic-simulator-pi.vercel.app)
[![React](https://img.shields.io/badge/React-19-61dafb?style=for-the-badge&logo=react)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-6-646cff?style=for-the-badge&logo=vite)](https://vite.dev)

An interactive web-based simulator for core combinational and sequential digital logic circuits, built as a study companion for Digital Logic Design.

**Live App:** [https://digital-logic-simulator-pi.vercel.app](https://digital-logic-simulator-pi.vercel.app)

---

## What It Includes

The simulator provides interactive SVG circuit diagrams, live input toggles, truth tables, and timing/waveform charts (via Recharts) for the following modules:

### Combinational Circuits
- **Adders**: Half Adder and Full Adder
- **Subtractors**: Binary Subtractor
- **Comparators**: Multi-bit Magnitude Comparator
- **Encoders & Decoders**: Priority/Standard Encoder and 3-to-8 Decoder
- **Multiplexers & Demultiplexers**: 4-to-1 MUX and 1-to-4 DEMUX

### Sequential Circuits
- **SR Latch**: Set-Reset latch behavior and invalid state visualization
- **Flip-Flops**: D, T, and JK Flip-Flops with interactive clock triggering
- **Clocking**: Comparison of level-triggered vs. edge-triggered behavior

---

## Tech Stack

- **React 19** (`react`, `react-dom`)
- **Recharts** (`recharts`) for waveform/timing charts
- **Vite 6** (`vite`, `@vitejs/plugin-react`)
- Custom inline **SVG** logic gate and circuit diagrams

---

## Project Structure

```text
├── DigitalLogicSimulator.jsx   # Main simulator UI, SVG diagrams, and circuit logic
├── src/main.jsx                # React entry point
├── index.html                  # HTML shell
├── package.json                # Dependencies and scripts
└── vite.config.js              # Vite configuration
```

---

## Running Locally

```bash
# 1. Clone the repository
git clone https://github.com/localmaximumx/digital-logic-simulator.git
cd digital-logic-simulator

# 2. Install dependencies
npm install

# 3. Start the dev server
npm run dev
```

### Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Build for production (`dist/`) |
| `npm run preview` | Preview the production build locally |
