// Runs the p5.js previews at the speed they ask for. Load it right after p5.
// The browser offers a frame on every refresh of the screen, and p5's own check skips
// too many of them when the refresh is not a multiple of the frame rate: a 60 fps sketch
// ran at 50 on a 75 Hz screen, and at 57 on a 144 Hz one. This keeps a schedule instead,
// like C++ Mode does.
(function () {
  const refresh = window.requestAnimationFrame.bind(window);
  let last = 0;  // when the last frame was due
  window.requestAnimationFrame = function (callback) {
    const sketch = window.p5 && p5.instance;
    if (!sketch || callback !== sketch._draw) return refresh(callback);
    return refresh(function tick(now) {
      if (sketch._loop) {
        const step = 1000 / sketch._targetFrameRate, due = last + step;
        if (now < due - 2) return refresh(tick);
        last = now - due > step ? now : due;      // fell behind: start over from here
        sketch._lastTargetFrameTime = -Infinity;  // past p5's own check
      }
      callback(now);
    });
  };
})();
