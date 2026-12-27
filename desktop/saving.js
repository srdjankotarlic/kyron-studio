// Only suggest a path. The native Save As dialog always controls the final destination.
function suggestedName(name, tag, suffix, ext) {
  const clean = value => value.normalize('NFC').replace(/[<>:"/\\|?*\x00-\x1f]/g, '-')
    .trim().replace(/^[. ]+|[. ]+$/g, '');
  const base = clean(name).replace(/(\.(mp4|mov|webm|json))+$/i, '').trim() || 'Kyron';
  let stem = [base, clean(tag), suffix].filter(Boolean).join(' - ');
  if (/^(con|prn|aux|nul|com[1-9¹²³]|lpt[1-9¹²³]) *(?:\.|$)/i.test(stem)) stem = '_' + stem;
  return stem + '.' + ext;
}
const saveKey = 'kyron-save-v1';
let folder = '', pendingNumber = null;
function saveSettings() {
  try {
    localStorage.setItem(saveKey, JSON.stringify({
      name: $('file-name').value, tag: $('file-tag').value, mode: $('file-mode').value,
      number: $('file-number').value, remember: $('remember-folder').checked,
      folder: $('remember-folder').checked ? folder : ''
    }));
  } catch { toast('Automatsko čuvanje nije dostupno.'); }
}
function proposal(ext) {
  const mode = $('file-mode').value;
  let suffix = '';
  if (mode === 'number') suffix = $('file-number').value.padStart(3,'0');
  if (mode === 'date') {
    const d = new Date();
    suffix = new Date(d.getTime()-d.getTimezoneOffset()*60000).toISOString().slice(0,19).replace('T','_').replace(/:/g,'-');
  }
  if (mode === 'size') suffix = geometry.width+'x'+(state.scope==='strip'?geometry.barHeight:geometry.height)+'-'+state.fps+'fps';
  const name = suggestedName($('file-name').value,$('file-tag').value,suffix,ext);
  return { name, folder };
}
function showProposal() {
  $('number-label').hidden = $('file-mode').value !== 'number';
  const proposalName = proposal(state.format).name;
  const stem = proposalName.slice(0,proposalName.lastIndexOf('.')+1);
  $('file-preview').textContent = selectedFormats().map(ext => stem+ext).join('\n');
  $('folder-path').textContent = folder || 'Desktop';
}
function checkedProposal(ext) {
  if ($('file-mode').value === 'number' && (!$('file-number').value || !$('file-number').validity.valid)) {
    $('file-number').focus(); $('file-number').reportValidity(); return null;
  }
  const result = proposal(ext);
  if (new TextEncoder().encode(result.name.normalize('NFD')).length > 240) {
    toast('Skrati naziv ili oznaku.'); $('file-name').focus(); return null;
  }
  return result;
}
function setFolder(path) {
  folder = path; showProposal(); saveSettings();
}
function initSaving() {
  try {
    const saved = JSON.parse(localStorage.getItem(saveKey) || '{}');
    for (const key of ['name','tag','mode','number']) {
      if (typeof saved[key] === 'string') $('file-'+key).value = saved[key];
    }
    $('remember-folder').checked = saved.remember !== false;
    if (saved.remember && typeof saved.folder === 'string') folder = saved.folder;
  } catch {}
  $('saving').addEventListener('input', () => { showProposal(); saveSettings(); });
  $('choose-folder').onclick = () => native({action:'chooseFolder',folder});
  $('desktop-folder').onclick = () => setFolder('');
  showProposal();
}
