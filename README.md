<div align="center">
  <img src="https://via.placeholder.com/150/7c5cfc/ffffff?text=PixelForge" alt="PixelForge Logo" width="120" height="120" style="border-radius: 20px;">
  
  # 🎨 PixelForge — Advanced Image Editor

  **A Professional, Browser-Based Image Editing Studio**

  [![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)](https://developer.mozilla.org/en-US/docs/Web/HTML)
  [![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
  [![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](https://developer.mozilla.org/en-US/docs/Web/JavaScript)

  <p align="center">
    PixelForge is a powerful, lightweight, and fully client-side image editor built with vanilla web technologies. It offers a premium dark theme UI and a comprehensive suite of editing tools ranging from basic filters to drawing and text overlays.
  </p>
</div>

---

## ✨ Key Features

### 🎛️ Advanced Adjustments
Fine-tune your images with real-time CSS filters applied directly via the Canvas API:
- **Brightness & Contrast**: Perfect your image lighting.
- **Saturate & Grayscale**: Control color intensity.
- **Sepia & Hue Rotate**: Apply creative color effects.
- **Blur**: Add softness or depth.
- **Opacity & Invert**: Advanced blending and creative inversion.

### 📐 Transformations & Cropping
- **Transform**: Rotate left/right (90°), flip horizontally/vertically, and use a precision free-rotate slider.
- **Crop**: Interactive drag-to-select cropping with support for freeform and fixed aspect ratios (1:1, 4:3, 16:9).

### 🖌️ Creative Tools
- **Draw Studio**: Freehand brush, eraser, line, rectangle, and circle tools. Features an interactive color picker and adjustable brush size.
- **Text Overlay**: Add typography to your images. Customize font size, family (Inter, Arial, Georgia, etc.), color, bold, and italic styles with simple click-to-place mechanics.

### ⚡ Professional Workflow
- **Undo/Redo History**: Robust history stack (up to 40 steps) allowing you to revert or reapply changes safely.
- **Zoom & Pan**: Mouse-wheel and button-based zoom controls (in, out, fit to screen) for precision editing.
- **Compare Mode**: Click and hold to instantly compare your edited version with the original image.
- **Drag & Drop**: Seamlessly import images by dragging them directly onto the canvas.

### 💾 Versatile Export
- Export your masterpiece in multiple formats: **PNG (Lossless)**, **JPEG (Compressed)**, or **WebP (Modern)**.
- Adjustable quality slider for JPEG and WebP formats to balance file size and visual fidelity.

---

## ⌨️ Keyboard Shortcuts

Speed up your workflow with native keyboard shortcuts:

| Shortcut | Action |
| :--- | :--- |
| `Ctrl` + `Z` / `Cmd` + `Z` | Undo last action |
| `Ctrl` + `Y` / `Cmd` + `Y` | Redo action |
| `Ctrl` + `S` / `Cmd` + `S` | Open Export Dialog |
| `+` / `=` | Zoom In |
| `-` | Zoom Out |
| `0` | Fit to Screen |
| `Escape` | Cancel Crop / Text Placement / Close Modal |

---

## 🛠️ Technology Stack

PixelForge is built to be fast and completely serverless (client-side processing only):
- **Structure**: Semantic HTML5.
- **Styling**: Tailwind CSS (via CDN) for rapid, responsive layout building, complemented by custom CSS for complex range sliders and keyframe animations.
- **Logic**: Vanilla JavaScript (ES6+).
- **Rendering**: HTML5 `<canvas>` API for high-performance image manipulation.
- **Icons**: Google Material Icons Round.

---

## 🚀 Getting Started

Since PixelForge is entirely client-side, setup is instantaneous!

1. Clone the repository:
   ```bash
   git clone https://github.com/yourusername/pixelforge.git
   ```
2. Navigate to the project directory:
   ```bash
   cd pixelforge
   ```
3. Open `index.html` in your favorite modern web browser (Chrome, Firefox, Safari, Edge).
   *Note: For the best experience, you can serve it via a local development server like Live Server (VS Code) or Python's `http.server`.*

---

## 🎨 UI Showcase
*(You can add a screenshot of your beautiful interface here by replacing `screenshot.png` with your actual image path)*
![PixelForge UI Placeholder](https://via.placeholder.com/1200x600/111118/7c5cfc?text=PixelForge+Workspace)

---

## 📄 License

This project is open-source and available under the [MIT License](LICENSE). Feel free to fork, modify, and use it in your own projects!
