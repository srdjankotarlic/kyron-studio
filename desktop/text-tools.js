// Keep the insertion point when a toolbar button is clicked with the mouse.
// Native edit menus and keyboard shortcuts continue to use the browser's own undo history.
function installTextTools() {
  const field = $('text');
  const bind = (id, run) => {
    $(id).addEventListener('mousedown', event => event.preventDefault());
    $(id).addEventListener('click', () => {
      field.focus({preventScroll:true});
      run();
    });
  };
  bind('copy-text', () => {
    if (!field.value) return;
    const text = field.value.slice(field.selectionStart, field.selectionEnd) || field.value;
    native({action:'copyTickerText', text});
  });
  bind('paste-text', () => native({action:'pasteTickerText'}));
  bind('clear-text', () => {
    if (!field.value) return;
    field.select();
    replaceSelection('');
  });

  function replaceSelection(text) {
    // execCommand performs an undoable edit and fires the same input event as typing.
    if (document.execCommand(text ? 'insertText' : 'delete', false, text)) return;
    field.setRangeText(text, field.selectionStart, field.selectionEnd, 'end');
    field.dispatchEvent(new Event('input', {bubbles:true}));
  }

  function fit(text) {
    const room = field.maxLength - field.value.length + field.selectionEnd - field.selectionStart;
    if (text.length <= room) return text;
    toast('Tekst je predugačak. Ograničenje je 1500 znakova.');
    return text.slice(0, room).replace(/[\uD800-\uDBFF]$/, '');
  }
  // AppKit passes plain text as a JS argument, never as executable source.
  window.pasteTickerText = text => {
    if (document.activeElement !== field) return;
    const value = fit(text.replace(/\r\n?/g, '\n'));
    if (value) replaceSelection(value);
  };
  field.addEventListener('paste', event => {
    const text = event.clipboardData?.getData('text/plain')?.replace(/\r\n?/g, '\n');
    if (text) fit(text); // Native paste already respects maxlength.
  });
}
installTextTools();
