'use strict';
const { spawn } = require('node:child_process');
const fs = require('node:fs/promises');
const path = require('node:path');
const os = require('node:os');
const { randomUUID } = require('node:crypto');

function validateExport(message) {
  if (!message || !['mp4', 'mov', 'webm'].includes(message.format)) throw new Error('Format videa nije ispravan.');
  if (!Array.isArray(message.args) || message.args.length > 150 || !message.args.every(v => typeof v === 'string' && v.length < 32768)) throw new Error('Podešavanja videa nisu ispravna.');
  const formats = message.formats ?? [message.format];
  if (!Array.isArray(formats) || formats[0] !== message.format || new Set(formats).size !== formats.length ||
      formats.some(ext=>!['mp4','mov','webm'].includes(ext)) ||
      message.args.at(-1) !== 'kajron.'+formats.at(-1) ||
      formats.some(ext=>!message.args.includes('kajron.'+ext)) ||
      message.args.filter(arg=>arg==='-an').length !== formats.length)
    throw new Error('Izlazni format nije ispravan.');
  if (!Number.isSafeInteger(message.frames) || message.frames < 1 || message.frames > 1000000) throw new Error('Trajanje videa nije ispravno.');
  for (const key of ['base', 'track', 'fg', 'mask']) {
    if (typeof message.layers?.[key] !== 'string' || message.layers[key].length > 130000000) throw new Error('Slika kajrona nije ispravna.');
  }
}
function outputPaths(message, target) {
  const stem = target.slice(0,-path.extname(target).length);
  return (message.formats ?? [message.format]).map((ext,i)=>i ? stem+'.'+ext : target);
}

async function installExclusive(source, target) {
  try { await fs.link(source,target); }
  catch (error) {
    if (error.code === 'EEXIST') throw error;
    await fs.copyFile(source,target,fs.constants.COPYFILE_EXCL);
  }
}

// Stage every output before replacing any existing files. Roll back a partial commit.
async function deliver(files, control) {
  let bytes = 0;
  for (const file of files) {
    const size = (await fs.stat(file.output)).size;
    if (!size) throw new Error('Video-fajl je prazan.');
    bytes += size;
    await fs.copyFile(file.output,file.staging);
    if (control.cancelled) return null;
  }
  try {
    for (const file of files) {
      const old = await fs.lstat(file.target).catch(e=>{if(e.code!=='ENOENT') throw e;});
      if (old) {
        if (!control.approved?.has(file.target)) throw new Error((control.conflictMessage || 'File already exists.')+' '+path.basename(file.target));
        if (!old.isFile()) throw new Error('Invalid file destination: '+file.target);
        await fs.rename(file.target,file.backup);
        file.moved = true;
      }
      // An ordinary Windows rename can clobber a file created after lstat.
      // Install without replacement even on USB volumes without hard links.
      await installExclusive(file.staging,file.target);
      file.installed = true;
    }
  } catch (error) {
    for (const file of [...files].reverse()) {
      if (file.installed) await fs.unlink(file.target).catch(()=>{});
      if (file.moved) await installExclusive(file.backup,file.target).then(()=>fs.unlink(file.backup)).catch(()=>{});
    }
    throw error;
  }
  for (const file of files) if (file.moved) await fs.unlink(file.backup).catch(()=>{});
  return bytes;
}

async function renderExport(enginePath, message, target, control, onProgress = () => {}) {
  validateExport(message);
  const folder = await fs.mkdtemp(path.join(os.tmpdir(), 'kajron-'));
  const paths = outputPaths(message,target);
  const files = (message.formats ?? [message.format]).map((ext,i)=>{
    const staging = path.join(path.dirname(target),'.kajron-'+randomUUID()+'.'+ext);
    return {ext, target:paths[i], staging, backup:staging+'.bak', output:path.join(folder,'output.'+ext)};
  });
  let log = '';
  try {
    for (const [key, name] of Object.entries({ base: 'base.png', track: 'track.png', fg: 'foreground.png', mask: 'mask.png' })) {
      const data = Buffer.from(message.layers[key], 'base64');
      if (!data.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10]))) throw new Error('Slika kajrona nije PNG.');
      await fs.writeFile(path.join(folder, name), data);
    }
    if (control.cancelled) return null;
    const args = ['-nostdin', '-hide_banner', '-progress', 'pipe:1', '-nostats'];
    for (const arg of message.args) {
      const file = files.find(item=>arg === 'kajron.'+item.ext);
      if (file) args.push('-f',file.ext,file.output);
      else args.push(arg);
    }
    let buffer = '';
    const code = await new Promise((resolve, reject) => {
      const child = spawn(enginePath, args, { cwd: folder, windowsHide: true, shell: false, stdio: ['ignore', 'pipe', 'pipe'] });
      control.process = child;
      if (control.cancelled) child.kill();
      child.stdout.on('data', data => {
        buffer += data.toString();
        const lines = buffer.split(/\r?\n/); buffer = lines.pop();
        for (const line of lines) if (/^frame=\s*\d+/.test(line)) {
          const frame = Number(line.split('=')[1]);
          onProgress(Math.min(99, 5 + frame / message.frames * 94), `Pravljenje videa · ${frame} / ${message.frames} frejmova`);
        }
      });
      child.stderr.on('data', data => { log = (log + data.toString()).slice(-1000000); });
      child.once('error', reject);
      child.once('close', resolve);
    });
    control.process = null;
    if (control.cancelled) return null;
    if (code !== 0) { const error = new Error('Video nije napravljen. Pokušaj samo traku ili manju rezoluciju.'); error.encoderLog = log; throw error; }
    const bytes = await deliver(files,control);
    if (bytes === null) return null;
    return { type:'complete', paths, path:target, name:path.basename(target), format:message.format, bytes };
  } finally {
    control.process = null;
    for (const file of files) await fs.rm(file.staging, { force: true }).catch(() => {});
    await fs.rm(folder, { recursive: true, force: true }).catch(() => {});
  }
}
module.exports = { validateExport, renderExport, outputPaths };
