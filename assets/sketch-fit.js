// Shows a sketch's canvas scaled to fit the page with smooth edges. Load it before the sketch.
// Browsers shrink a canvas by skipping pixels, so once it is less than half size its
// edges turn into stairs that crawl while things move. This halves it step by step
// into a canvas with exactly the screen's pixels instead. The sketch's own canvas stays
// on top, invisible, for the mouse and keyboard.
(function () {
  let drawn = false;
  const getContext = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (type, options) {
    // keep the frame until it has been copied
    if (/webgl/.test(type)) options = Object.assign({}, options, { preserveDrawingBuffer: true });
    return getContext.call(this, type, options);
  };
  function watch(kind, names) {
    if (!kind) return;
    for (const name of names) {
      const original = kind.prototype[name];
      if (original) kind.prototype[name] = function (...args) { drawn = true; return original.apply(this, args); };
    }
  }
  const drawImage = CanvasRenderingContext2D.prototype.drawImage;
  watch(window.WebGLRenderingContext, ['clear', 'drawArrays', 'drawElements']);
  watch(window.WebGL2RenderingContext, ['clear', 'drawArrays', 'drawElements', 'blitFramebuffer']);
  watch(window.CanvasRenderingContext2D, ['putImageData', 'drawImage', 'fill', 'stroke', 'fillRect', 'clearRect', 'fillText']);

  const style = document.createElement('style');
  style.textContent = 'canvas{position:absolute;top:0;left:0;opacity:0}#p5_loading{display:none}#sketch-view{width:100% !important;height:100% !important;opacity:1;pointer-events:none}';
  document.head.appendChild(style);
  const view = document.createElement('canvas'), steps = [document.createElement('canvas'), document.createElement('canvas')];
  view.id = 'sketch-view';
  addEventListener('resize', () => { drawn = true; });

  function copy() {
    requestAnimationFrame(copy);
    if (!drawn) return;
    const sketch = document.querySelector('canvas:not(#sketch-view)');
    const w = Math.round(innerWidth * devicePixelRatio), h = Math.round(innerHeight * devicePixelRatio);
    if (!sketch || !sketch.width || !w || !h) return;
    if (!view.parentNode) document.body.appendChild(view);
    if (view.width !== w || view.height !== h) { view.width = w; view.height = h; }
    const fit = Math.min(w / sketch.width, h / sketch.height);
    const toW = Math.round(sketch.width * fit), toH = Math.round(sketch.height * fit);
    let from = sketch, i = 0;
    while (from.width > toW * 2) {
      const step = steps[i++ % 2], sw = Math.ceil(from.width / 2), sh = Math.ceil(from.height / 2);
      if (step.width !== sw || step.height !== sh) { step.width = sw; step.height = sh; }
      const c = step.getContext('2d');
      c.globalCompositeOperation = 'copy';
      drawImage.call(c, from, 0, 0, sw, sh);
      from = step;
    }
    const c = view.getContext('2d');
    c.globalCompositeOperation = 'copy';
    c.imageSmoothingQuality = 'high';
    drawImage.call(c, from, (w - toW) / 2, (h - toH) / 2, toW, toH);
    drawn = false;
  }
  requestAnimationFrame(copy);
})();
