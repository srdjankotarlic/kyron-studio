const {test} = require('node:test');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const fs = require('node:fs');

const source = fs.readFileSync(__dirname+'/../desktop/text-tools.js', 'utf8');

function fixture() {
  const document = {activeElement:null, execCommand(){return false;}};
  const calls = [], notices = [], field = Object.assign(new EventTarget(), {
    value:'Kyron ЧĆŽ', selectionStart:0, selectionEnd:0, maxLength:1500,
    focus(){document.activeElement = this;},
    select(){this.selectionStart = 0; this.selectionEnd = this.value.length;},
    setRangeText(value, start, end) {
      this.value = this.value.slice(0,start) + value + this.value.slice(end);
      this.selectionStart = this.selectionEnd = start + value.length;
    }
  });
  const controls = {text:field};
  for (const name of ['copy-text','paste-text','clear-text']) controls[name] = new EventTarget();
  const context = {document, window:{}, $:id=>controls[id], Event, native:obj=>calls.push(obj), toast:msg=>notices.push(msg)};
  vm.runInNewContext(source,context);
  return {field, calls, notices, document, click:id=>controls[id].dispatchEvent(new Event('click')), paste:context.window.pasteTickerText};
}
test('copy selection or all, clear preserves focus and sends input, empty copy preserves clipboard',()=>{
  const {field, calls, click, document} = fixture();
  let edits = 0;
  field.addEventListener('input',()=>edits++);
  click('copy-text');
  assert.equal(calls[0].text,field.value);
  field.selectionStart = 6;
  field.selectionEnd = 9;
  click('copy-text');
  assert.equal(calls[1].text,'ЧĆŽ');
  click('clear-text');
  assert.equal(field.value,'');
  assert.equal(document.activeElement,field);
  click('copy-text');
  assert.equal(calls.length,2);
  assert.equal(edits,1);
});
test('paste replaces selection, preserves surrounding content, normalizes line breaks and ignores stale replies',()=>{
  const {field, calls, click, paste, document} = fixture();
  field.selectionEnd = 5;
  click('paste-text');
  assert.equal(calls[0].action,'pasteTickerText');
  paste('A\r\nB');
  assert.equal(field.value,'A\nB ЧĆŽ');
  document.activeElement = null;
  paste('ignored');
  assert.equal(field.value,'A\nB ЧĆŽ');
});
test('paste never splits an emoji or deletes text when no space remains',()=>{
  const {field, notices, click, paste} = fixture();
  field.maxLength = field.value.length+1;
  click('paste-text');
  paste('🎥');
  assert.equal(field.value,'Kyron ЧĆŽ');
  assert.equal(notices.length,1);
  paste('AB');
  assert.equal(field.value,'AKyron ЧĆŽ');
  paste('CD');
  assert.equal(field.value,'AKyron ЧĆŽ');
});
