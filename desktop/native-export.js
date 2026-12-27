// Native messages are handled by the bundled macOS application; no network or server.
const native = (message) => window.webkit.messageHandlers.desktop.postMessage(message);
let exporting = false, cancelled = false;
let activeFormats = [], renderStarted = 0;
const formatNames = list => list.map(f => f === 'webm' ? 'WebM' : f.toUpperCase()).join(' + ');
function progress(value, message) {
  $('encode-progress').value = Math.min(100, Math.max(0, value));
  if (message) $('export-status').textContent = message;
  const seconds = Math.round((performance.now() - renderStarted)/1000);
  $('export-detail').textContent = formatNames(activeFormats) + ' · ' + Math.round(value) + '% · ' + formatTime(seconds);
}
function finishNativeExport() {
  $('saving').disabled = false;
  pendingNumber = null;
  exporting = false;
  $('export').disabled = false;
  refreshExportAction();
  $('export-progress').hidden = true;
}
window.desktopEvent = (event) => {
  if (event.type === 'folderChosen') { setFolder(event.folder); return; }
  if (graphicEvent(event)) return;
  if (event.type === 'fontsLoaded') { installFontChoices(event); return; }
  if (event.type === 'progress') progress(event.value, event.message);
  if (event.type === 'complete') {
    if (pendingNumber !== null) {
      if (pendingNumber < 999999) $('file-number').value = String(pendingNumber + 1);
      else $('file-mode').value = 'date';
    }
    if (event.folder && $('remember-folder').checked) folder = event.folder;
    saveSettings();
    finishNativeExport();
    $('export-result').hidden = false;
    $('export-result').firstElementChild.textContent = `✓ Sačuvan ${String(event.format || '').toUpperCase()} video · ${(event.bytes / 1048576).toFixed(1)} MB`;
    $('download-again').textContent = window.kajronDesktop ? 'Prikaži u folderu ↗' : 'Prikaži u Finder-u ↗';
    $('download-again').title = event.path;
    if (event.paths?.length > 1) {
      const result = $('export-result').firstElementChild;
      const title = document.createElement('span');
      title.textContent = 'Sačuvani formati';
      result.replaceChildren('✓ ',title,' · '+formatNames(activeFormats)+' · '+(event.bytes/1048576).toFixed(1)+' MB');
    }
    $('saved-path').textContent = (event.paths || [event.path]).join('\n');
    $('saved-path').hidden = false;
    toast(event.paths?.length > 1 ? '✓ '+formatNames(activeFormats) : `Video je sačuvan: ${event.name}`);
  }
  if (event.type === 'cancelled') { finishNativeExport(); toast('Izvoz je otkazan.'); }
  if (event.type === 'failed') { finishNativeExport(); $('saved-path').textContent = event.message; $('saved-path').hidden = false; toast(event.message); }
  if (event.type === 'notice') toast(event.message);
  if (event.type === 'projectLoaded') {
    graphicsQueue = graphicsQueue.then(async () => {
      await Promise.all([fontsReady,graphicsReady]);await fontInstallQueue;
      const parsed = event.project;
      if (!['Kajron Studio', 'Kajron Atomic Studio', 'Kyron Studio'].includes(parsed.app) || ![1,2].includes(parsed.version) || typeof parsed.settings?.text !== 'string') throw new Error('Izaberi ispravan Kyron Studio JSON projekat.');
      const next = sanitize(parsed.settings);
      const assets=parsed.graphicAssets || [];
      if(!Array.isArray(assets)||assets.length>12)throw new Error('Slika nije ispravna.');
      if(assets.length){const stored=await storeGraphicAssets(assets);await registerGraphicAssets(stored);}
      await ensureGraphicImages(next.graphics);
      noteFontChoice();
      const missingFont = /^AtomicFont_/.test(parsed.settings.font || '') && !enums.font.includes(parsed.settings.font);
      extraFormats = []; state = next; playTime = 0; updateUI(true); persist(); updateGraphicTools(true);refreshExportAction();
      toast(missingFont ? 'Projekat je učitan. Dodaj njegov TTF/OTF font na ovom računaru; privremeno je izabran Arial.' : 'Projekat je učitan.');
    }).catch(error=>toast(error.message || 'Izaberi ispravan Kyron Studio JSON projekat.'));
  }
};
async function encodeBase64(bytes) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.split(',')[1]);
    reader.onerror = () => reject(new Error('Priprema slike nije uspela.'));
    reader.readAsDataURL(new Blob([bytes], { type: 'image/png' }));
  });
}
$('export').addEventListener('click', async () => {
  if (exporting) return;
  state = sanitize({ ...state, format: $('format').value });
  const s = { ...state }, g = calc(s);
  if (!g.text) { toast('Prvo unesi tekst kajrona.'); $('tab-content').click(); $('text').focus(); return; }
  const destination = checkedProposal(s.format);
  if (!destination) return;
  pendingNumber = $('file-mode').value === 'number' ? Number($('file-number').value) : null;
  activeFormats = selectedFormats();
  renderStarted = performance.now();
  $('saving').disabled = true;
  exporting = true; cancelled = false;
  refreshExportAction();
  $('export').disabled = true;
  $('export').textContent = 'Renderovanje…';
  $('export-progress').hidden = false;
  $('export-result').hidden = true;
  $('saved-path').hidden = true;
  progress(1, 'Priprema kajrona…');
  try {
    await graphicsReady; await graphicsQueue; await readyTextFont(s);
    Object.assign(g,calc(s));
    const rendered = await renderLayers(s, g);
    const layers = {};
    for (const key of ['base', 'track', 'fg', 'mask']) layers[key] = await encodeBase64(rendered[key]);
    if (cancelled) { finishNativeExport(); return; }
    progress(3, 'Izaberi gde želiš da sačuvaš video…');
    native({ action: 'export', layers, args: renderCommand(s, g, activeFormats), formats:activeFormats, format: s.format, frames: g.frames, ...destination });
  } catch (error) { finishNativeExport(); toast(error.message || 'Izvoz nije uspeo.'); }
});
$('cancel-export').addEventListener('click', () => { cancelled = true; native({ action: 'cancel' }); });
$('download-again').addEventListener('click', e => { e.preventDefault(); native({ action: 'reveal' }); });
$('save-project').addEventListener('click', async () => {
  try {
    await graphicsReady;await graphicsQueue;
    const ids=[...new Set(state.graphics.map(a=>a.asset))];
    const graphicAssets=ids.map(id=>{const a=windowGraphicAsset(id);return {id:a.id,name:a.name,data:a.data};});
    const contents=JSON.stringify({app:'Kyron Studio',version:2,settings:settingsForStorage(state),graphicAssets},null,2);
    if(new TextEncoder().encode(contents).length>64000000)throw new Error('Projekat je prevelik.');
    const destination = checkedProposal('json');
    if (destination) native({action:'saveProject',contents,...destination});
  }catch(error){toast(error.message);}
});
$('import-project').addEventListener('click', () => native({ action: 'loadProject' }));
$('add-fonts').addEventListener('click', () => native({ action: 'importFonts' }));
$('font').addEventListener('input', noteFontChoice);
$('fullscreen').addEventListener('click', () => native({ action: 'fullscreen' }));
document.querySelector('.brand').addEventListener('click', e => { e.preventDefault(); window.scrollTo({ top: 0, behavior: 'smooth' }); });

function refreshExportAction() {
  showProposal();
  $('render-formats').disabled = exporting;
  if (!exporting) {
    const label = document.createElement('span');
    label.textContent = 'Renderuj';
    const count = document.createElement('small');
    count.textContent = formatNames(selectedFormats());
    $('export').replaceChildren('▶ ',label,count);
  }
}
document.addEventListener('input', () => { if (!exporting) refreshExportAction(); });
$('reset').addEventListener('click', () => { extraFormats = []; syncFormats(); refreshExportAction(); });
initDesignTools();updateUI(true);initSaving();initFormats(); refreshExportAction(); requestAnimationFrame(tick);
native({ action: 'loadFonts' });
