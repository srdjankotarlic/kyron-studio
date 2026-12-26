const {test} = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');
const context = vm.createContext({});
vm.runInContext(fs.readFileSync(__dirname+'/../desktop/saving.js','utf8'),context);
const name = context.suggestedName;
test('preserve Unicode and internal dots, change only known extensions',()=>{
  assert.equal(name('  Пренос Č.2.MP4.mov ', 'UŽIVO', '007', 'webm'),'Пренос Č.2 - UŽIVO - 007.webm');
  assert.equal(name('Show.v2','', '', 'json'),'Show.v2.json');
});
test('safe names for both file systems',()=>{
  assert.equal(name('...','','','mov'),'Kyron.mov');
  assert.equal(name('CON','','','mov'),'_CON.mov');
  assert.equal(name('a/b:c','1?','','mp4'),'a-b-c - 1-.mp4');
});
