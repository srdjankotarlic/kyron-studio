// Execute inside a disposable, running copy of either packaged renderer.
(() => {
  const original = state, wasPlaying = playing, time = playTime, selected = selectedGraphic;
  const check = (ok, label) => { if (!ok) throw Error('Control failed: '+label); };
  const change = (id,value) => {
    const field = $(id);
    if (field.type === 'checkbox') field.checked = value;
    else field.value = String(value);
    field.dispatchEvent(new Event('input',{bubbles:true}));
  };
  try {
    state=sanitize({...defaults,resolution:'custom',customWidth:640,customHeight:360,graphics:original.graphics});
    playing=false;updateUI(true);
    for (const tab of ['style','motion','content']) {
      $('tab-'+tab).click();
      check($('tab-'+tab).getAttribute('aria-selected')==='true',tab);
    }
    for (const mode of ['scene','transparent']) {
      $('bg-'+mode).click();check($('stage').classList.contains('scene-on')===(mode==='scene'),mode);
    }
    for (const [open,close] of [['guide-open','guide-close'],['guide-bottom','guide-done']]) {
      $(open).click();check($('guide').open,open);$(close).click();check(!$('guide').open,close);
    }
    for (const [key,id] of Object.entries(bindings)) {
      if (['format','textOnly'].includes(key)) continue;
      const input=$(id);
      const old=state[key];
      const choices=input.tagName==='SELECT' ? Array.from(input.options,o=>o.value) :
        input.type==='checkbox' ? [!old] : input.type==='color' ? ['#fe375b'] :
        typeof old==='string' ? ['Prilog · Тест'] : [Number(input.min)||0,Number(input.max)];
      for(let value of choices) {
        if (typeof old==='number') value=Number(value);
        change(id,value);
        check(state[key]===value,id+' '+value+' gave '+state[key]);
        check(geometry.frames>0 && geometry.contentWidth>0 && geometry.contentHeight>0,'layout '+id);
      }
      change(id,old);
    }
    const line=document.querySelector('.timeline');
    $('restart').click();$('play').click();check(playing,'play');
    for(const [key,frame] of [['Home',0],['ArrowRight',1],['ArrowLeft',0],['End',geometry.frames-1]]) {
      line.dispatchEvent(new KeyboardEvent('keydown',{key,cancelable:true}));
      check(!playing && Math.round(playTime*state.fps)===frame,key);
    }
    $('restart').click();check(playTime===0,'restart');
    if (state.graphics.length>1) {
      selectedGraphic=state.graphics[0].id;updateGraphicTools(true);
      $('graphic-front').click();check(state.graphics[1].id===selectedGraphic,'front');
      $('graphic-back').click();check(state.graphics[0].id===selectedGraphic,'back');
      for (const key of ['enabled','anchor','placement','fit','opacity','x','y','width','height']) {
        const input=$('graphic-'+key);
        const values=input.options?Array.from(input.options,o=>o.value):key==='enabled'?[false,true]:[25];
        for(const value of values) {
          change(input.id,value);
          check(state.graphics[0][key]===value,input.id+' '+value);
        }
      }
      const count=state.graphics.length, asset=state.graphics[0].asset;
      $('remove-graphic').click();check(state.graphics.length===count-1,'remove graphic');
      $('graphic-library').value=asset;$('reuse-graphic').click();check(state.graphics.length===count,'reuse graphic');
    }
    $('reset').click();check(state.fps===60 && selectedFormats().length===1,'reset');
    return true;
  } finally {
    state=original;playing=wasPlaying;playTime=time;selectedGraphic=selected;
    updateUI(true);updateGraphicTools(true);persist();refreshExportAction();
  }
})()
