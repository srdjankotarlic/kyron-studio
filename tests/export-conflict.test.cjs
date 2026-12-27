const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const os = require('node:os');
const vm = require('node:vm');

test('a file added after Save As survives and previously replaced formats are rolled back', async t => {
  const source = await fs.readFile(path.join(__dirname,'../desktop/windows/exporter.cjs'),'utf8');
  const {deliver,installExclusive} = vm.runInNewContext(source+'\n;({deliver,installExclusive})', {require,module:{}});
  const root = await fs.mkdtemp(path.join(os.tmpdir(),'kyron-conflict-'));
  t.after(()=>fs.rm(root,{recursive:true,force:true}));
  const files = ['mov','mp4'].map(ext=>({
    output:path.join(root,'encoded.'+ext),target:path.join(root,'final.'+ext),
    staging:path.join(root,'staging.'+ext),backup:path.join(root,'backup.'+ext)
  }));
  await fs.writeFile(files[0].target,'original');
  const control = {approved:new Set([files[0].target])};
  for (const file of files) await fs.writeFile(file.output,'rendered');
  await fs.writeFile(files[1].target,'late arrival');
  await assert.rejects(deliver(files,control),/File already exists/);
  await assert.rejects(installExclusive(files[1].staging,files[1].target),{code:'EEXIST'});
  assert.equal(await fs.readFile(files[0].target,'utf8'),'original');
  assert.equal(await fs.readFile(files[1].target,'utf8'),'late arrival');
});
