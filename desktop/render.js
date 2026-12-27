// Render the ticker once. Each selected encoder consumes the same frames and timestamps.
function renderCommand(s, g, formats) {
  const base = buildCommand(s,g);
  if (formats.length === 1) return base;
  const args = base.slice(0,base.indexOf('-map'));
  const graph = args.indexOf('-filter_complex')+1;
  const flatten = s.transparent && formats.includes('mp4');
  const labels = formats.map(ext => flatten && ext === 'mp4' ? '[alphaMP4]' : '[to'+ext+']');
  args[graph] += ';[out]split='+formats.length+labels.join('');
  if (flatten) {
    const height = s.scope === 'strip' ? g.barHeight : g.height;
    args[graph] += ';color=c=black:s='+g.width+'x'+height+':r='+s.fps+',format=rgba[matte];[matte][alphaMP4]overlay=0:0:format=auto:shortest=1[tomp4]';
  }
  const threads = Math.max(1, Math.floor(Math.min(navigator.hardwareConcurrency || 4,8)/formats.length));
  for (const format of formats) {
    const settings = {...s,format,transparent:format !== 'mp4' && s.transparent};
    args.push('-map','[to'+format+']','-frames:v',String(g.frames),'-r',String(s.fps),'-fps_mode','cfr',
      ...desktopCodecOptions(settings,g),'-an','-threads',String(threads),'kajron.'+format);
  }
  return args;
}

let extraFormats = [];
function selectedFormats() {
  return [state.format,...extraFormats.filter(f => f !== state.format && !(state.textOnly && f === 'mp4'))];
}
function syncFormats() {
  if (state.textOnly) extraFormats = extraFormats.filter(ext=>ext!=='mp4');
  for (const button of document.querySelectorAll('[data-step-px]')) {
    const speed = Number(button.dataset.stepPx)*state.fps;
    button.disabled = state.motion === 'static' || speed < 30;
    button.textContent = speed+' px/s';
    button.setAttribute('aria-pressed',String(state.speed===speed && !button.disabled));
  }
  const timeline = document.querySelector('.timeline');
  timeline.setAttribute('aria-valuemax',geometry.frames-1);
  timeline.setAttribute('aria-valuenow',Math.floor((playTime%geometry.duration)*state.fps));
  const selected = selectedFormats();
  for (const ext of enums.format) {
    const box = $('export-'+ext);
    box.checked = selected.includes(ext);
    box.disabled = state.textOnly && ext === 'mp4';
  }
  $('mov-codec').textContent = state.quality === 'high' ? 'ProRes 4444' : 'PNG';
  $('format-note').replaceChildren(...selected.filter(ext=>ext!=='mp4').map(format=>{
    const line = document.createElement('span');
    line.style.display = 'block';
    line.textContent = desktopFormatDescription({...state,format});
    return line;
  }));
  $('alpha-hint').hidden = !state.textOnly && !selected.includes('mp4');
}
function initFormats() {
  initMotionControls();
  for (const ext of enums.format) $('export-'+ext).addEventListener('change',() => {
    const selected = enums.format.filter(f => $('export-'+f).checked);
    if (!selected.length) { syncFormats(); toast('Ostavi bar jedan format.'); return; }
    const format = selected[0];
    extraFormats = selected.slice(1);
    state = sanitize({...state,format,transparent:state.format==='mp4' ? format!=='mp4' : state.transparent});
    updateUI(true); persist(); refreshExportAction();
  });
  $('render-jump').onclick = () => {
    $('export-panel').scrollIntoView({block:'start'});
    $('export-'+state.format).focus({preventScroll:true});
  };
  $('language').addEventListener('change',refreshExportAction);
}

function initMotionControls() {
  for (const button of document.querySelectorAll('[data-step-px]')) {
    button.onclick = () => {
      $('speed').value = Number(button.dataset.stepPx)*state.fps;
      $('speed').dispatchEvent(new Event('input',{bubbles:true}));
    };
  }
  const timeline = document.querySelector('.timeline');
  let resume = false;
  function seek(frame) {
    const current = Math.max(0,Math.min(geometry.frames-1,Math.round(frame)));
    playTime = current/state.fps;
    paintPreview(playTime);
    timeline.setAttribute('aria-valuenow',current);
  }
  function scrub(event) {
    const rect = timeline.getBoundingClientRect();
    seek((event.clientX-rect.left)/rect.width*(geometry.frames-1));
  }
  timeline.onpointerdown = event => {
    if (event.button !== 0) return;
    timeline.setPointerCapture(event.pointerId);
    resume = playing; playing = false;
    scrub(event);
  };
  timeline.onpointermove = event => { if (timeline.hasPointerCapture(event.pointerId)) scrub(event); };
  timeline.onlostpointercapture = () => { playing = resume; lastTime = performance.now(); };
  timeline.onkeydown = event => {
    const frame = Math.floor(playTime*state.fps+1e-7);
    const keys = {ArrowLeft:frame-1, ArrowRight:frame+1, Home:0, End:geometry.frames-1};
    if (!Object.hasOwn(keys,event.key)) return;
    event.preventDefault();
    if (playing) $('play').click();
    seek(keys[event.key]);
  };
}
