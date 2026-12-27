'use strict';
const { app, BrowserWindow, clipboard, dialog, ipcMain, Menu, shell } = require('electron');
const path = require('node:path');
const fs = require('node:fs/promises');
const { pathToFileURL } = require('node:url');
const { randomUUID, createHash } = require('node:crypto');
const {readGraphics,storeGraphics} = require('./graphics.cjs');
const { validateExport, renderExport, outputPaths } = require('./exporter.cjs');

app.setPath('userData', path.join(app.getPath('appData'), 'Kajron Atomic Studio'));

const translations = require('./translations.json');
let language = 'en';
const L = text => language === 'en' ? (translations[text] || text) : text;
const indexPath = path.join(__dirname, 'ui', 'index.html');
let win, control = null, completedPath = null, exiting = false;
const send = value => { if (win && !win.isDestroyed()) win.webContents.send('kajron-event', value); };
const trigger = id => { if (win && !win.isDestroyed()) win.webContents.executeJavaScript(`document.getElementById(${JSON.stringify(id)}).click()`); };

async function saveFolder(message) {
  const dir = message.folder;
  if (typeof dir === 'string' && path.isAbsolute(dir) && (await fs.stat(dir).catch(()=>null))?.isDirectory()) return dir;
  return app.getPath('desktop');
}
async function finalPath(picked, ext) {
  if (picked.canceled || !picked.filePath) return null;
  if (path.extname(picked.filePath).toLowerCase() === '.'+ext) return picked.filePath;
  const target = picked.filePath + '.' + ext;
  // The native overwrite question covers only the originally selected path.
  if (await fs.stat(target).catch(error => { if(error.code !== 'ENOENT') throw error; })) {
    const answer = await dialog.showMessageBox(win, {type:'warning', message:L('Zameni postojeći fajl?'),
      detail:target, buttons:['OK',L('Otkaži')], defaultId:1, cancelId:1});
    if (answer.response !== 0) return null;
  }
  return target;
}
async function exportVideo(message) {
  if (control) return;
  const current = { cancelled: false, process: null };
  control = current;
  try {
    validateExport(message);
    const ext = message.format;
    const picked = await dialog.showSaveDialog(win, {
      title: L('Izvezi kajron kao video') + ' · ' + (message.formats ?? [ext]).join(' + ').toUpperCase(),
      defaultPath: path.join(await saveFolder(message), path.basename(message.name || `kajron.${ext}`)),
      filters: [{ name: `${ext.toUpperCase()} video`, extensions: [ext] }],
      properties: ['showOverwriteConfirmation', 'createDirectory']
    });
    if (picked.canceled || !picked.filePath || current.cancelled) { send({ type: 'cancelled' }); return; }
    const target = await finalPath(picked,ext);
    if (!target || current.cancelled) { send({type:'cancelled'}); return; }
    // Capture before the secondary confirmation so a newly arrived file is never approved.
    current.approved = new Set();
    current.conflictMessage = language === 'en' ? 'A file appeared during rendering. Choose a different name.' : 'Fajl se pojavio tokom renderovanja. Izaberi drugo ime.';
    for (const file of outputPaths(message,target)) {
      if (await fs.lstat(file).catch(e=>{ if(e.code !== 'ENOENT') throw e; })) current.approved.add(file);
    }
    const conflicts = [...current.approved].filter(file=>file !== target);
    if (conflicts.length) {
      const answer = await dialog.showMessageBox(win,{type:'warning',message:L('Zameni i ove fajlove?'),
        detail:conflicts.join('\n'),buttons:['OK',L('Otkaži')],cancelId:1,defaultId:1});
      if (answer.response !== 0 || current.cancelled) { send({type:'cancelled'}); return; }
    }
    const result = await renderExport(path.join(__dirname, 'bin', 'ffmpeg.exe'), message, target, current,
      (value, label) => send({ type: 'progress', value, message: label }));
    if (!result) { send({ type: 'cancelled' }); return; }
    completedPath = target;
    send({...result,folder:path.dirname(target)});
  } catch (error) {
    if (current.cancelled) send({ type: 'cancelled' });
    else {
      if (error.encoderLog) await fs.writeFile(path.join(app.getPath('userData'), 'last-export.log'), error.encoderLog).catch(() => {});
      send({ type: 'failed', message: error.message || L('Izvoz nije uspeo.') });
    }
  } finally { if (control === current) control = null; }
}
async function saveProject(message) {
  if (typeof message.contents !== 'string' || Buffer.byteLength(message.contents) > 64000000) return;
  const result = await dialog.showSaveDialog(win, { title: L('Sačuvaj projekat'), defaultPath: path.join(await saveFolder(message), path.basename(message.name || 'Kyron.json')), properties:['showOverwriteConfirmation','createDirectory'], filters: [{ name: L('Kyron Studio projekat'), extensions: ['json'] }] });
  const target = await finalPath(result,'json');
  if (!target) return;
  const staging = `${target}.${randomUUID()}.tmp`;
  try {
    await fs.writeFile(staging, message.contents, 'utf8');
    await fs.rename(staging, target);
    send({ type: 'notice', message: L('Projekat je sačuvan.') });
  } finally { await fs.rm(staging, { force: true }).catch(() => {}); }
}
async function loadProject() {
  const picked = await dialog.showOpenDialog(win, { title: L('Otvori projekat'), filters: [{ name: L('Kyron Studio projekat'), extensions: ['json'] }], properties: ['openFile'] });
  if (picked.canceled || !picked.filePaths[0]) return;
  if ((await fs.stat(picked.filePaths[0])).size > 64000000) throw new Error(L('Projekat je prevelik.'));
  send({ type: 'projectLoaded', project: JSON.parse(await fs.readFile(picked.filePaths[0], 'utf8')) });
}
async function readFonts() {
  const folder = path.join(app.getPath('userData'), 'fonts');
  const filenames = (await fs.readdir(folder).catch(() => [])).filter(name => /^[a-f0-9]{64}\.json$/.test(name)).slice(0,32);
  const result = [];
  for (const filename of filenames) {
    try {
      const item = JSON.parse(await fs.readFile(path.join(folder,filename),'utf8'));
      if (!/^[a-f0-9]{64}\.(ttf|otf|woff|woff2)$/.test(item.file)) continue;
      const binary = await fs.readFile(path.join(folder,item.file));
      if (binary.length>10000000) continue;
      result.push({ family:item.family,label:item.label,data:binary.toString('base64') });
    } catch {}
  }
  return result;
}
function validFontHeader(data) {
  return data.length >= 12 && ['00010000','4f54544f','74727565','774f4646','774f4632'].includes(data.subarray(0,4).toString('hex'));
}
async function importFonts() {
  const picked = await dialog.showOpenDialog(win, { title: L('Dodaj fontove u Kyron Studio'), filters: [{ name: L('Fontovi (TTF / OTF / WOFF / WOFF2)'), extensions: ['ttf','otf','woff','woff2'] }], properties: ['openFile','multiSelections'] });
  if (picked.canceled) return;
  const folder = path.join(app.getPath('userData'),'fonts');
  await fs.mkdir(folder,{recursive:true});
  let selectedFamily = null;
  let library = await readFonts();
  let total = library.reduce((sum,font) => sum + Buffer.byteLength(font.data,'base64'),0);
  const warnings = [];
  for (const file of picked.filePaths) {
    try {
      const ext = path.extname(file).slice(1).toLowerCase();
      if (!['ttf','otf','woff','woff2'].includes(ext)) throw new Error(L('Izaberi ispravan font.'));
      if ((await fs.stat(file)).size > 10000000) throw new Error(L('Font je prevelik. Najveća veličina fonta je 10 MB.'));
      const data = await fs.readFile(file);
      if (!validFontHeader(data)) throw new Error(L('Izaberi ispravan font.'));
      const hash = createHash('sha256').update(data).digest('hex');
      let filename = hash + '.' + ext;
      const previous = await fs.readFile(path.join(folder,hash+'.json'),'utf8').then(JSON.parse).catch(() => null);
      if (previous && typeof previous.file === 'string' && previous.file.startsWith(hash+'.') && /^[a-f0-9]{64}\.(ttf|otf|woff|woff2)$/.test(previous.file)) filename = previous.file;
      if (!(await fs.access(path.join(folder,filename)).then(() => true,() => false))) {
        if (library.length >= 32 || total + data.length > 40000000) throw new Error(L('Biblioteka fontova je puna (32 fonta / 40 MB).'));
        await fs.writeFile(path.join(folder,filename),data);
        total += data.length;
      }
      const item = { family: 'AtomicFont_'+hash, label: path.basename(file,path.extname(file)), file: filename };
      await fs.writeFile(path.join(folder,hash+'.json'),JSON.stringify(item),'utf8');
      selectedFamily = item.family;
      library = await readFonts();
    } catch (error) { warnings.push(path.basename(file) + ': ' + error.message); }
  }
  send({ type: 'fontsLoaded', fonts: library, selectedFamily, warning: warnings.slice(0,3).join(' · ') });
}
async function importGraphics(message) {
  const picked=await dialog.showOpenDialog(win,{title:L('Dodaj grafike i slike'),filters:[{name:L('Grafike (PNG / JPG / WebP / SVG)'),extensions:['png','jpg','jpeg','webp','svg']}],properties:['openFile','multiSelections']});
  if(picked.canceled)return;
  const images=[],warnings=[];
  for(const file of picked.filePaths.slice(0,12)){
    try{
      const ext=path.extname(file).slice(1).toLowerCase();
      const types={png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',webp:'image/webp',svg:'image/svg+xml'};
      if(!types[ext])throw new Error(L('Izaberi PNG, JPG, WebP ili SVG.'));
      if((await fs.stat(file)).size>20000000)throw new Error(L('Ulazna slika je prevelika (najviše 20 MB).'));
      images.push({name:path.basename(file),mime:types[ext],data:(await fs.readFile(file)).toString('base64')});
    }catch(error){warnings.push(path.basename(file)+': '+error.message);}
  }
  if(picked.filePaths.length>12)warnings.push(L('Najviše 12 slika po projektu.'));
  send({type:'graphicsImported',images,kind:message.kind==='background'?'background':'image',warning:warnings.slice(0,3).join(' · ')});
}
function createWindow() {
  win = new BrowserWindow({
    width: 1340, height: 1000, minWidth: 960, minHeight: 700, title: 'Kyron Studio',
    backgroundColor: '#111315', icon: path.join(__dirname, 'icon.ico'), show: false,
    webPreferences: { preload: path.join(__dirname, 'preload.cjs'), nodeIntegration: false, contextIsolation: true, sandbox: true }
  });
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
  win.webContents.on('will-navigate', event => event.preventDefault());
  win.webContents.session.setPermissionRequestHandler((_contents, _permission, callback) => callback(false));
  win.webContents.on('context-menu', (_event, {isEditable, editFlags}) => {
    if (!isEditable) return;
    Menu.buildFromTemplate([
      {role:'undo', label:L('Poništi'), enabled:editFlags.canUndo},
      {role:'redo', label:L('Ponovi'), enabled:editFlags.canRedo},
      {type:'separator'},
      {role:'cut', label:L('Iseci'), enabled:editFlags.canCut},
      {role:'copy', label:L('Kopiraj'), enabled:editFlags.canCopy},
      {role:'paste', label:L('Nalepi'), enabled:editFlags.canPaste},
      {type:'separator'},
      {role:'selectAll', label:L('Izaberi sve')}
    ]).popup({window:win});
  });
  win.loadFile(indexPath);
  win.once('ready-to-show', () => win.show());
  win.on('close', event => {
    if (control && !exiting) {
      const choice = dialog.showMessageBoxSync(win, { type: 'question', message: L('Izvoz videa je u toku.'), detail: L('Zatvaranje aplikacije će otkazati tekući izvoz.'), buttons: [L('Nastavi izvoz'), L('Otkaži i zatvori')], defaultId: 0, cancelId: 0 });
      if (choice === 0) { event.preventDefault(); return; }
      control.cancelled = true; control.process?.kill();
    }
  });
  setupMenu();
}
function setupMenu() {
  Menu.setApplicationMenu(Menu.buildFromTemplate([
    { label: L('Datoteka'), submenu: [
      { label: L('Sačuvaj projekat…'), accelerator: 'CmdOrCtrl+S', click: () => trigger('save-project') },
      { label: L('Otvori projekat…'), accelerator: 'CmdOrCtrl+O', click: () => trigger('import-project') },
      { type: 'separator' },
      { label: L('Izvezi video…'), accelerator: 'CmdOrCtrl+E', click: () => trigger('export') },
      { label: L('Prikaži poslednji video'), click: () => { if (completedPath) shell.showItemInFolder(completedPath); } },
      { type: 'separator' }, { role: 'quit', label: L('Zatvori Kyron Studio') }
    ] },
    { label: L('Uređivanje'), submenu: [{ role: 'undo', label: L('Poništi') }, { role: 'redo', label: L('Ponovi') }, { type: 'separator' }, { role: 'cut', label: L('Iseci') }, { role: 'copy', label: L('Kopiraj') }, { role: 'paste', label: L('Nalepi') }, { role: 'selectAll', label: L('Izaberi sve') }] },
    { label: L('Prikaz'), submenu: [{ role: 'resetZoom', label: L('Stvarna veličina') }, { role: 'zoomIn', label: L('Uvećaj') }, { role: 'zoomOut', label: L('Umanji') }, { role: 'togglefullscreen', label: L('Ceo ekran') }] },
    { label: L('Pomoć'), submenu: [{ label: L('Kako ubaciti kajron u OBS'), click: () => trigger('guide-open') }, { label: L('O aplikaciji'), click: () => dialog.showMessageBox(win, { message: 'Kyron Studio ' + app.getVersion(), detail: L('Lokalni generator video-kajrona za OBS. Svi resursi i video-pogon uključeni su u instalaciju. Internet nije potreban.') }) }] }
  ]));
}
ipcMain.on('kajron-message', (event, message) => {
  if (!win || event.sender !== win.webContents || event.senderFrame?.url !== pathToFileURL(indexPath).href || !message || typeof message.action !== 'string') return;
  Promise.resolve().then(async () => {
    switch (message.action) {
      case 'setLanguage': language = message.language === 'sr' ? 'sr' : 'en'; setupMenu(); break;
      case 'copyTickerText':
        if (typeof message.text === 'string' && message.text.length > 0 && message.text.length <= 1500) {
          await clipboard.writeText(message.text);
          send({type:'notice', message:L('Tekst je kopiran.')});
        }
        break;
      case 'pasteTickerText':
        if (await clipboard.readText()) {
          if (!event.sender.isDestroyed() && event.sender === win?.webContents) event.sender.paste();
        }
        else send({type:'notice', message:L('Nema teksta za lepljenje.')});
        break;
      case 'chooseFolder': {
        const result = await dialog.showOpenDialog(win,{title:L('Izaberi folder…'),defaultPath:await saveFolder(message),properties:['openDirectory','createDirectory']});
        if (!result.canceled && result.filePaths[0]) send({type:'folderChosen',folder:result.filePaths[0]});
        break;
      }
      case 'export': await exportVideo(message); break;
      case 'cancel': if (control) { control.cancelled = true; control.process?.kill(); } break;
      case 'reveal': if (completedPath) shell.showItemInFolder(completedPath); break;
      case 'saveProject': await saveProject(message); break;
      case 'loadProject': await loadProject(); break;
      case 'loadGraphics': send({type:'graphicsLoaded',assets:await readGraphics(path.join(app.getPath('userData'),'graphics'))}); break;
      case 'importGraphics': await importGraphics(message); break;
      case 'storeGraphics': {
        try { send({type:'graphicsStored',requestId:message.requestId,assets:await storeGraphics(path.join(app.getPath('userData'),'graphics'),message.assets)}); }
        catch(error){send({type:'graphicsStored',requestId:message.requestId,error:L(error.message)});}
        break;
      }
      case 'loadFonts': send({type:'fontsLoaded',fonts:await readFonts()}); break;
      case 'importFonts': await importFonts(); break;
      case 'fullscreen': win.setFullScreen(!win.isFullScreen()); break;
    }
  }).catch(error => send({ type: 'notice', message: error.message || L('Operacija nije uspela.') }));
});
if (!app.requestSingleInstanceLock()) app.quit();
else {
  app.on('second-instance', () => { if (win) { if (win.isMinimized()) win.restore(); win.show(); win.focus(); } });
  app.whenReady().then(createWindow);
  app.on('window-all-closed', () => app.quit());
}
