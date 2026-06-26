# Slope Field Grapher

A polished web app for visualizing first-order differential equations of the form **dy/dx = f(x, y)**.

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)

## Features

- **Equation input** — Type `f(x, y)` with validation powered by [math.js](https://mathjs.org/)
- **Slope field rendering** — Adjustable grid density, segment length, and line thickness
- **Solution curves** — Click anywhere on the graph to trace a solution via RK4 integration
- **Presets** — Linear, exponential decay, logistic growth, sinusoidal forcing, and more
- **Interactive view** — Pan bounds, scroll to zoom, reset view
- **Export** — Download the graph as PNG

## Getting started

```bash
npm install
npm run dev
```

Open [http://localhost:5173](http://localhost:5173) in your browser.

## Build

```bash
npm run build
npm run preview
```

## Usage

1. Enter an equation (default: `x - y`) or pick a preset from the dropdown.
2. Adjust view bounds and slope field settings in the sidebar.
3. Click on the graph to draw solution curves from that initial condition.
4. Use scroll or the zoom controls to explore; export when ready.

## Tech stack

- React + TypeScript
- Vite
- math.js (safe expression parsing)
- HTML Canvas (rendering)

## License

MIT
