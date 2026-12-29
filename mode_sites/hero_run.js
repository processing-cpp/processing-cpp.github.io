// The server checks or builds the sketch and replies with links to the files.
// logo_sketch.html runs them on the mode's own engine.
async function heroFile(url, as) {
  const r = await fetch(HERO_API + url);
  if (!r.ok) throw new Error(url + ': ' + r.status);
  return as === 'text' ? r.text() : r.arrayBuffer();
}

let heroStart = null;
window.addEventListener('message', e => {
  const frame = document.querySelector('#hero-preview-overlay iframe');
  if (!e.data || !frame || e.source !== frame.contentWindow) return;
  if (e.data.type === 'sketch-ready' && heroStart) { frame.contentWindow.postMessage(heroStart, '*'); heroStart = null; }
  if (e.data.type === 'sketch-error') alert('Error:\n' + e.data.text.substring(0, 300));
});

function heroLaunch(start) {
  heroStart = Object.assign({ type: 'run' }, start);
  const iframe = document.createElement('iframe');
  iframe.setAttribute('sandbox', 'allow-scripts');
  iframe.style.cssText = 'position:absolute;top:0;left:0;width:100%;height:100%;border:none;';
  iframe.src = '/assets/logo_sketch.html#run';
  document.querySelector('#hero-preview-overlay iframe').replaceWith(iframe);
}

async function heroRun() {
  const buttons = [document.getElementById('hero-run-btn'), document.getElementById('hero-sketch-run-btn')];
  buttons.forEach(b => { b.textContent = '...'; b.disabled = true; });
  try {
    const code = heroEditor ? heroEditor.getValue() : HERO_DEFAULT;
    const resp = await fetch(HERO_API + '/compile', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code }),
    });
    const data = await resp.json();
    if (data.error) alert('Error:\n' + data.error.substring(0, 300));
    else if (!resp.ok) throw new Error('it replied ' + resp.status);
    else if ('__KEY__' === 'scheme') {
      const [js, ...scripts] = await Promise.all([data.sketch_url, ...data.runtime_urls].map(u => heroFile(u, 'text')));
      heroLaunch({ code, js, scripts });
    } else if ('__KEY__' === 'lua') {
      const [runner, wasm, sketch] = await Promise.all([heroFile(data.runner_js_url, 'text'), heroFile(data.runner_wasm_url), heroFile(data.sketch_url, 'text')]);
      heroLaunch({ runner: true, scripts: [runner], wasm, files: { 'sketch.lua': sketch }, args: ['sketch.lua'] });
    } else heroLaunch({ wasm: await heroFile(data.sketch_url) });
  } catch (e) { alert('Server unreachable: ' + e.message); }
  buttons.forEach(b => { b.textContent = '▶ Run'; b.disabled = false; });
}
