/* ========================================================
   PixelForge — Professional Image Editor
   Complete Feature Set
   ======================================================== */

// ─── State ───────────────────────────────────────────────
const state = {
    imageLoaded: false,
    originalImageData: null,
    history: [],
    historyIndex: -1,
    zoom: 1,
    rotation: 0,
    flipH: false,
    flipV: false,
    isDrawing: false,
    drawTool: 'brush',
    activeTool: 'filters',
    cropRatio: 'free',
    isCropping: false,
    cropStart: null,
    cropRect: null,
    textPlacing: false,
    textBold: false,
    textItalic: false,
    filters: {
        brightness: 100, contrast: 100, saturate: 100,
        sepia: 0, grayscale: 0, blur: 0,
        'hue-rotate': 0, opacity: 100, invert: 0
    }
};

// ─── DOM References ──────────────────────────────────────
const canvas       = document.getElementById('canvas');
const ctx          = canvas.getContext('2d');
const imgEl        = document.getElementById('img');
const uploadInput  = document.getElementById('upload');
const canvasArea   = document.getElementById('canvas-area');
const canvasWrapper = document.getElementById('canvas-wrapper');
const emptyState   = document.getElementById('empty-state');
const zoomLabel    = document.getElementById('zoom-label');
const imgDimensions = document.getElementById('img-dimensions');
const toast        = document.getElementById('toast');
const exportModal  = document.getElementById('export-modal');
const cropOverlay  = document.getElementById('crop-overlay');
const cropSelection = document.getElementById('crop-selection');

// ─── Helpers ─────────────────────────────────────────────
function showToast(msg, duration = 2200) {
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => toast.classList.remove('show'), duration);
}

function setZoomLabel() {
    zoomLabel.textContent = Math.round(state.zoom * 100) + '%';
}

function buildFilterString(f = state.filters) {
    return `brightness(${f.brightness}%) contrast(${f.contrast}%) saturate(${f.saturate}%) ` +
           `sepia(${f.sepia}%) grayscale(${f.grayscale}%) blur(${f.blur}px) ` +
           `hue-rotate(${f['hue-rotate']}deg) opacity(${f.opacity}%) invert(${f.invert}%)`;
}

function redraw() {
    if (!state.imageLoaded) return;
    ctx.save();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.filter = buildFilterString();
    const cx = canvas.width / 2, cy = canvas.height / 2;
    ctx.translate(cx, cy);
    ctx.rotate((state.rotation * Math.PI) / 180);
    ctx.scale(state.flipH ? -1 : 1, state.flipV ? -1 : 1);
    ctx.drawImage(imgEl, -imgEl.naturalWidth / 2, -imgEl.naturalHeight / 2, imgEl.naturalWidth, imgEl.naturalHeight);
    ctx.restore();
}

// ─── History (Undo / Redo) ───────────────────────────────
function saveHistory() {
    const snapshot = ctx.getImageData(0, 0, canvas.width, canvas.height);
    state.history = state.history.slice(0, state.historyIndex + 1);
    state.history.push(snapshot);
    if (state.history.length > 40) state.history.shift();
    state.historyIndex = state.history.length - 1;
    updateHistoryBtns();
}

function updateHistoryBtns() {
    document.getElementById('undo-btn').disabled = state.historyIndex <= 0;
    document.getElementById('redo-btn').disabled = state.historyIndex >= state.history.length - 1;
}

function undo() {
    if (state.historyIndex <= 0) return;
    state.historyIndex--;
    ctx.putImageData(state.history[state.historyIndex], 0, 0);
    updateHistoryBtns();
    showToast('↩ Undo');
}

function redo() {
    if (state.historyIndex >= state.history.length - 1) return;
    state.historyIndex++;
    ctx.putImageData(state.history[state.historyIndex], 0, 0);
    updateHistoryBtns();
    showToast('↪ Redo');
}

// ─── Upload & Load Image ─────────────────────────────────
function loadImage(file) {
    if (!file || !file.type.startsWith('image/')) { showToast('⚠ Please select a valid image'); return; }
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
        imgEl.src = reader.result;
        imgEl.onload = () => {
            canvas.width  = imgEl.naturalWidth;
            canvas.height = imgEl.naturalHeight;
            state.imageLoaded = true;
            state.rotation = 0;
            state.flipH = false;
            state.flipV = false;
            resetFiltersState();
            resetSliders();
            redraw();
            saveHistory();
            emptyState.style.display = 'none';
            canvasWrapper.style.display = 'inline-block';
            applyZoom();
            imgDimensions.textContent = `${imgEl.naturalWidth} × ${imgEl.naturalHeight}px — ${(file.size / 1024).toFixed(0)} KB`;
            showToast('✅ Image loaded!');
        };
    };
}

uploadInput.addEventListener('change', () => loadImage(uploadInput.files[0]));

// Drag & Drop
canvasArea.addEventListener('dragover', e => { e.preventDefault(); canvasArea.classList.add('drag-over'); });
canvasArea.addEventListener('dragleave', () => canvasArea.classList.remove('drag-over'));
canvasArea.addEventListener('drop', e => {
    e.preventDefault();
    canvasArea.classList.remove('drag-over');
    loadImage(e.dataTransfer.files[0]);
});

// ─── Filters ─────────────────────────────────────────────
const filterSliders = document.querySelectorAll('.styled-slider[id]');

filterSliders.forEach(slider => {
    const unit   = slider.dataset.unit || '';
    const valEl  = document.getElementById(slider.id + '-val') || document.getElementById(slider.id.replace('-','') + '-val');
    const dispEl = document.getElementById(slider.id + '-val');
    slider.addEventListener('input', () => {
        const v = parseFloat(slider.value);
        if (dispEl) dispEl.textContent = v + unit;
        if (state.filters.hasOwnProperty(slider.id)) {
            state.filters[slider.id] = v;
            redraw();
        }
        // Dynamic slider gradient
        const pct = ((v - slider.min) / (slider.max - slider.min)) * 100;
        slider.style.background = `linear-gradient(to right, #7c5cfc ${pct}%, #22222e ${pct}%)`;
    });
    // Init gradient
    const pct = ((slider.value - slider.min) / (slider.max - slider.min)) * 100;
    slider.style.background = `linear-gradient(to right, #7c5cfc ${pct}%, #22222e ${pct}%)`;
});

function resetFiltersState() {
    state.filters = { brightness:100, contrast:100, saturate:100, sepia:0, grayscale:0, blur:0, 'hue-rotate':0, opacity:100, invert:0 };
}

function resetSliders() {
    const defaults = { brightness:100, contrast:100, saturate:100, sepia:0, grayscale:0, blur:0, 'hue-rotate':0, opacity:100, invert:0 };
    Object.keys(defaults).forEach(id => {
        const sl = document.getElementById(id);
        const vl = document.getElementById(id + '-val');
        if (sl) {
            sl.value = defaults[id];
            const u = sl.dataset.unit || '';
            if (vl) vl.textContent = defaults[id] + u;
            const pct = ((defaults[id] - sl.min) / (sl.max - sl.min)) * 100;
            sl.style.background = `linear-gradient(to right, #7c5cfc ${pct}%, #22222e ${pct}%)`;
        }
    });
    // rotation slider
    const rsl = document.getElementById('rotate-angle');
    const rvl = document.getElementById('rotate-angle-val');
    if (rsl) { rsl.value = 0; if(rvl) rvl.textContent = '0°'; rsl.style.background = 'linear-gradient(to right, #7c5cfc 50%, #22222e 50%)'; }
}

// ─── Reset All ───────────────────────────────────────────
document.getElementById('reset-all-btn').addEventListener('click', () => {
    if (!state.imageLoaded) return;
    resetFiltersState();
    resetSliders();
    state.rotation = 0; state.flipH = false; state.flipV = false;
    redraw();
    saveHistory();
    showToast('↺ All settings reset');
});

// ─── Transform ───────────────────────────────────────────
document.getElementById('rotate-left-btn').addEventListener('click', () => {
    if (!state.imageLoaded) return;
    state.rotation = (state.rotation - 90 + 360) % 360;
    redraw(); saveHistory(); showToast('↺ Rotated left');
});
document.getElementById('rotate-right-btn').addEventListener('click', () => {
    if (!state.imageLoaded) return;
    state.rotation = (state.rotation + 90) % 360;
    redraw(); saveHistory(); showToast('↻ Rotated right');
});
document.getElementById('flip-h-btn').addEventListener('click', () => {
    if (!state.imageLoaded) return;
    state.flipH = !state.flipH; redraw(); saveHistory(); showToast('⟺ Flipped horizontal');
});
document.getElementById('flip-v-btn').addEventListener('click', () => {
    if (!state.imageLoaded) return;
    state.flipV = !state.flipV; redraw(); saveHistory(); showToast('⟳ Flipped vertical');
});

// Free Rotate Slider
const rotateAngle = document.getElementById('rotate-angle');
const rotateAngleVal = document.getElementById('rotate-angle-val');
rotateAngle.addEventListener('input', () => {
    if (!state.imageLoaded) return;
    state.rotation = parseInt(rotateAngle.value);
    rotateAngleVal.textContent = state.rotation + '°';
    const pct = ((state.rotation - rotateAngle.min) / (rotateAngle.max - rotateAngle.min)) * 100;
    rotateAngle.style.background = `linear-gradient(to right, #7c5cfc ${pct}%, #22222e ${pct}%)`;
    redraw();
});
rotateAngle.addEventListener('change', () => saveHistory());

// ─── Zoom ────────────────────────────────────────────────
function applyZoom() {
    canvasWrapper.style.transform = `scale(${state.zoom})`;
    setZoomLabel();
}
document.getElementById('zoom-in-btn').addEventListener('click', () => {
    state.zoom = Math.min(4, parseFloat((state.zoom + 0.15).toFixed(2)));
    applyZoom();
});
document.getElementById('zoom-out-btn').addEventListener('click', () => {
    state.zoom = Math.max(0.15, parseFloat((state.zoom - 0.15).toFixed(2)));
    applyZoom();
});
document.getElementById('zoom-fit-btn').addEventListener('click', () => {
    state.zoom = 1; applyZoom(); showToast('Fit to screen');
});
// Mouse wheel zoom
canvasArea.addEventListener('wheel', e => {
    if (!state.imageLoaded) return;
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.1 : -0.1;
    state.zoom = Math.min(4, Math.max(0.15, parseFloat((state.zoom + delta).toFixed(2))));
    applyZoom();
}, { passive: false });

// ─── Compare (Before / After) ────────────────────────────
const compareBtn = document.getElementById('compare-btn');
compareBtn.addEventListener('mousedown', () => {
    if (!state.imageLoaded) return;
    ctx.save();
    ctx.filter = 'none';
    const cx = canvas.width/2, cy = canvas.height/2;
    ctx.translate(cx,cy);
    ctx.rotate((state.rotation * Math.PI)/180);
    ctx.scale(state.flipH ? -1:1, state.flipV ? -1:1);
    ctx.drawImage(imgEl, -imgEl.naturalWidth/2, -imgEl.naturalHeight/2, imgEl.naturalWidth, imgEl.naturalHeight);
    ctx.restore();
    showToast('👁 Showing original…');
});
compareBtn.addEventListener('mouseup', () => { if (state.imageLoaded) { redraw(); showToast('Showing edited'); } });
compareBtn.addEventListener('mouseleave', () => { if (state.imageLoaded) redraw(); });

// ─── Tool Panels ─────────────────────────────────────────
const panels = { filters:'panel-filters', transform:'panel-transform', crop:'panel-crop', draw:'panel-draw', text:'panel-text' };
document.querySelectorAll('.sidebar-tool').forEach(btn => {
    btn.addEventListener('click', () => {
        const tool = btn.dataset.tool;
        document.querySelectorAll('.sidebar-tool').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        Object.values(panels).forEach(id => { const el = document.getElementById(id); if(el) el.style.display='none'; });
        const panel = document.getElementById(panels[tool]);
        if (panel) panel.style.display = '';
        state.activeTool = tool;
        if (tool !== 'crop') exitCropMode();
        if (tool !== 'draw') stopDrawing();
        canvas.style.cursor = tool === 'draw' ? 'crosshair' : tool === 'text' ? 'text' : tool === 'crop' ? 'crosshair' : 'default';
    });
});

// ─── Drawing Tool ─────────────────────────────────────────
let drawCanvas = document.createElement('canvas');
let drawCtx = drawCanvas.getContext('2d');
let drawStart = null;
let drawSnapshot = null;

document.querySelectorAll('.draw-tool-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.draw-tool-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        state.drawTool = btn.dataset.drawTool;
    });
});

const brushSizeSlider = document.getElementById('brush-size');
const brushSizeVal = document.getElementById('brush-size-val');
brushSizeSlider.addEventListener('input', () => { brushSizeVal.textContent = brushSizeSlider.value + 'px'; });

const drawColorInput = document.getElementById('draw-color');
const colorPreview = document.getElementById('color-preview');
drawColorInput.addEventListener('input', () => { colorPreview.style.background = drawColorInput.value; });

document.getElementById('clear-draw-btn').addEventListener('click', () => {
    if (!state.imageLoaded) return;
    redraw(); saveHistory(); showToast('🗑 Drawing cleared');
});

function getCanvasPos(e) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return { x: (clientX - rect.left) * scaleX, y: (clientY - rect.top) * scaleY };
}

function stopDrawing() { state.isDrawing = false; }

canvas.addEventListener('mousedown', onPointerDown);
canvas.addEventListener('mousemove', onPointerMove);
canvas.addEventListener('mouseup', onPointerUp);
canvas.addEventListener('touchstart', e => { e.preventDefault(); onPointerDown(e); }, { passive: false });
canvas.addEventListener('touchmove', e => { e.preventDefault(); onPointerMove(e); }, { passive: false });
canvas.addEventListener('touchend', onPointerUp);

function onPointerDown(e) {
    if (!state.imageLoaded) return;
    const pos = getCanvasPos(e);

    if (state.activeTool === 'draw') {
        state.isDrawing = true;
        drawStart = pos;
        drawSnapshot = ctx.getImageData(0, 0, canvas.width, canvas.height);
        ctx.beginPath();
        ctx.moveTo(pos.x, pos.y);
        ctx.strokeStyle = state.drawTool === 'eraser' ? '#000000' : drawColorInput.value;
        ctx.lineWidth = parseInt(brushSizeSlider.value);
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        if (state.drawTool === 'eraser') ctx.globalCompositeOperation = 'destination-out';
        else ctx.globalCompositeOperation = 'source-over';
    }

    if (state.activeTool === 'crop' && state.isCropping) {
        state.cropStart = pos;
        cropSelection.style.left = pos.x + 'px';
        cropSelection.style.top = pos.y + 'px';
        cropSelection.style.width = '0px';
        cropSelection.style.height = '0px';
    }

    if (state.activeTool === 'text' && state.textPlacing) {
        applyTextOnCanvas(pos);
    }
}

function onPointerMove(e) {
    if (!state.imageLoaded) return;
    const pos = getCanvasPos(e);

    if (state.activeTool === 'draw' && state.isDrawing) {
        if (state.drawTool === 'brush' || state.drawTool === 'eraser') {
            ctx.lineTo(pos.x, pos.y);
            ctx.stroke();
        } else {
            ctx.putImageData(drawSnapshot, 0, 0);
            ctx.beginPath();
            ctx.strokeStyle = drawColorInput.value;
            ctx.lineWidth = parseInt(brushSizeSlider.value);
            ctx.globalCompositeOperation = 'source-over';
            if (state.drawTool === 'line') {
                ctx.moveTo(drawStart.x, drawStart.y);
                ctx.lineTo(pos.x, pos.y);
                ctx.stroke();
            } else if (state.drawTool === 'rect') {
                ctx.strokeRect(drawStart.x, drawStart.y, pos.x - drawStart.x, pos.y - drawStart.y);
            } else if (state.drawTool === 'circle') {
                const rx = Math.abs(pos.x - drawStart.x) / 2;
                const ry = Math.abs(pos.y - drawStart.y) / 2;
                const cx = Math.min(drawStart.x, pos.x) + rx;
                const cy = Math.min(drawStart.y, pos.y) + ry;
                ctx.ellipse(cx, cy, rx, ry, 0, 0, 2 * Math.PI);
                ctx.stroke();
            }
        }
    }

    if (state.activeTool === 'crop' && state.isCropping && state.cropStart) {
        const rect = canvas.getBoundingClientRect();
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;
        let w = pos.x - state.cropStart.x;
        let h = pos.y - state.cropStart.y;
        if (state.cropRatio !== 'free') {
            const [rw, rh] = state.cropRatio.split(':').map(Number);
            const aspect = rw / rh;
            h = w / aspect;
        }
        cropSelection.style.left = (Math.min(state.cropStart.x, state.cropStart.x + w) / scaleX) + 'px';
        cropSelection.style.top = (Math.min(state.cropStart.y, state.cropStart.y + h) / scaleY) + 'px';
        cropSelection.style.width = (Math.abs(w) / scaleX) + 'px';
        cropSelection.style.height = (Math.abs(h) / scaleY) + 'px';
        state.cropRect = {
            x: Math.min(state.cropStart.x, state.cropStart.x + w),
            y: Math.min(state.cropStart.y, state.cropStart.y + h),
            w: Math.abs(w), h: Math.abs(h)
        };
    }
}

function onPointerUp() {
    if (state.activeTool === 'draw' && state.isDrawing) {
        state.isDrawing = false;
        ctx.globalCompositeOperation = 'source-over';
        saveHistory();
    }
    if (state.activeTool === 'crop') state.cropStart = null;
}

// ─── Crop ────────────────────────────────────────────────
document.querySelectorAll('.preset-btn').forEach(btn => {
    btn.addEventListener('click', () => {
        document.querySelectorAll('.preset-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        state.cropRatio = btn.dataset.ratio;
    });
});

// Activate crop mode when entering the crop panel
const cropPanel = document.getElementById('panel-crop');
const observer = new MutationObserver(() => {
    if (cropPanel.style.display !== 'none') {
        if (state.imageLoaded) activateCropMode();
    }
});
observer.observe(cropPanel, { attributes: true, attributeFilter: ['style'] });

function activateCropMode() {
    state.isCropping = true;
    cropOverlay.style.display = 'block';
    cropSelection.style.width = '0';
    cropSelection.style.height = '0';
}

function exitCropMode() {
    state.isCropping = false;
    cropOverlay.style.display = 'none';
    state.cropRect = null;
}

document.getElementById('crop-cancel-btn').addEventListener('click', () => {
    exitCropMode(); showToast('Crop cancelled');
});

document.getElementById('crop-apply-btn').addEventListener('click', () => {
    if (!state.cropRect || state.cropRect.w < 4 || state.cropRect.h < 4) { showToast('⚠ Select an area first'); return; }
    const { x, y, w, h } = state.cropRect;
    const data = ctx.getImageData(x, y, w, h);
    canvas.width = w; canvas.height = h;
    ctx.putImageData(data, 0, 0);
    imgDimensions.textContent = `${Math.round(w)} × ${Math.round(h)}px`;
    exitCropMode(); saveHistory(); showToast('✂ Crop applied!');
});

// ─── Text Overlay ─────────────────────────────────────────
const textBoldBtn = document.getElementById('text-bold-btn');
const textItalicBtn = document.getElementById('text-italic-btn');

textBoldBtn.addEventListener('click', () => {
    state.textBold = !state.textBold;
    textBoldBtn.classList.toggle('active', state.textBold);
});
textItalicBtn.addEventListener('click', () => {
    state.textItalic = !state.textItalic;
    textItalicBtn.classList.toggle('active', state.textItalic);
});

const textSizeSlider = document.getElementById('text-size');
const textSizeVal = document.getElementById('text-size-val');
textSizeSlider.addEventListener('input', () => { textSizeVal.textContent = textSizeSlider.value + 'px'; });

const textColorInput = document.getElementById('text-color');
const textColorPreview = document.getElementById('text-color-preview');
textColorInput.addEventListener('input', () => { textColorPreview.style.background = textColorInput.value; });

document.getElementById('apply-text-btn').addEventListener('click', () => {
    if (!state.imageLoaded) { showToast('⚠ Load an image first'); return; }
    const text = document.getElementById('text-input').value.trim();
    if (!text) { showToast('⚠ Enter some text'); return; }
    state.textPlacing = true;
    showToast('Click on the image to place text');
});

function applyTextOnCanvas(pos) {
    const text = document.getElementById('text-input').value.trim();
    if (!text) return;
    const size = parseInt(textSizeSlider.value);
    const font = document.getElementById('text-font').value;
    const weight = state.textBold ? 'bold ' : '';
    const style  = state.textItalic ? 'italic ' : '';
    ctx.save();
    ctx.filter = 'none';
    ctx.font = `${style}${weight}${size}px "${font}"`;
    ctx.fillStyle = textColorInput.value;
    ctx.shadowColor = 'rgba(0,0,0,0.5)';
    ctx.shadowBlur = 4;
    ctx.fillText(text, pos.x, pos.y);
    ctx.restore();
    state.textPlacing = false;
    saveHistory();
    showToast('✅ Text added!');
}

// ─── Export ───────────────────────────────────────────────
const exportFormatSel = document.getElementById('export-format');
const exportQuality   = document.getElementById('export-quality');
const exportQualityVal = document.getElementById('quality-value');
const qualityField    = document.getElementById('quality-field');

document.getElementById('export-btn').addEventListener('click', () => {
    if (!state.imageLoaded) { showToast('⚠ Load an image first'); return; }
    exportModal.style.display = 'flex';
});
document.getElementById('modal-close-btn').addEventListener('click', () => exportModal.style.display = 'none');
document.getElementById('export-cancel-btn').addEventListener('click', () => exportModal.style.display = 'none');
exportModal.addEventListener('click', e => { if (e.target === exportModal) exportModal.style.display = 'none'; });

exportFormatSel.addEventListener('change', () => {
    const fmt = exportFormatSel.value;
    qualityField.style.display = (fmt === 'image/jpeg' || fmt === 'image/webp') ? '' : 'none';
});
exportQuality.addEventListener('input', () => { exportQualityVal.textContent = exportQuality.value; });

document.getElementById('export-confirm-btn').addEventListener('click', () => {
    const fmt = exportFormatSel.value;
    const quality = parseInt(exportQuality.value) / 100;
    const name = document.getElementById('export-name').value.trim() || 'pixelforge-image';
    const ext = fmt === 'image/png' ? 'png' : fmt === 'image/webp' ? 'webp' : 'jpg';
    const link = document.createElement('a');
    link.download = `${name}.${ext}`;
    link.href = canvas.toDataURL(fmt, quality);
    link.click();
    exportModal.style.display = 'none';
    showToast(`💾 Exported as ${name}.${ext}`);
});

// ─── Keyboard Shortcuts ───────────────────────────────────
document.addEventListener('keydown', e => {
    const ctrl = e.ctrlKey || e.metaKey;
    if (ctrl && e.key === 'z') { e.preventDefault(); undo(); }
    if (ctrl && e.key === 'y') { e.preventDefault(); redo(); }
    if (ctrl && e.key === 's') { e.preventDefault(); if (state.imageLoaded) document.getElementById('export-btn').click(); }
    if (e.key === '=' || e.key === '+') { state.zoom = Math.min(4, parseFloat((state.zoom + 0.1).toFixed(2))); applyZoom(); }
    if (e.key === '-') { state.zoom = Math.max(0.15, parseFloat((state.zoom - 0.1).toFixed(2))); applyZoom(); }
    if (e.key === '0') { state.zoom = 1; applyZoom(); }
    if (e.key === 'Escape') { exportModal.style.display = 'none'; exitCropMode(); state.textPlacing = false; }
});

document.getElementById('undo-btn').addEventListener('click', undo);
document.getElementById('redo-btn').addEventListener('click', redo);

// ─── Init ─────────────────────────────────────────────────
updateHistoryBtns();
setZoomLabel();