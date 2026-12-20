function mountNasExtras(root,{q,make,icon,button,bar,status,idle,selection}){
  const host=q('#editor-container'), message=q('#editor-message');
  const empty=make('div','nf-no-file',host.parentNode);
  empty.append(icon('edit'));
  make('strong','',empty,'尚未打开文件');
  make('span','',empty,'在浏览页点击文件名，即可查看和编辑内容。');
  button(empty,'folder','浏览文件',()=>q('#tab-filemanager a').click(),true);
  const list=q('#file-list-container');
  let scroll=null,dirty=false,baseline='',pending=null,revision=0;
  function mark(value){
    dirty=value;
    host.toggleAttribute('data-dirty',value);
  }
  list.addEventListener('click',()=>{
    scroll={top:list.scrollTop,left:list.scrollLeft,path:q('#path-input').value};
  },true);
  const unsaved=make('dialog','nf-unsaved',host.parentNode);
  unsaved.setAttribute('aria-label','尚未保存');
  make('strong','',unsaved,'文件有未保存的修改');
  const note=make('p','',unsaved);
  const choices=make('div','',unsaved);
  button(choices,null,'继续编辑',()=>unsaved.close(),true);
  let destination;
  const discard=button(choices,null,'放弃修改',()=>{
    unsaved.close();
    mark(false);
    pending=null;
    host.replaceChildren();
    destination.click();
  },true);
  root.addEventListener('click',event=>{
    const tab=event.target.closest('.cbi-tabmenu a');
    const mode=event.target.closest('#toggle-hex-mode,#toggle-text-mode');
    if(pending&&(tab||mode||event.target.closest('#editor-container .custom-save-button'))){
      event.preventDefault();event.stopImmediatePropagation();nasToast('正在保存，请稍候');return;
    }
    if(event.target.closest('#editor-container .custom-save-button')){
      pending={editor:host.firstElementChild,text:q('#editor-textarea')?.value,revision};
    }
    if(dirty&&(mode||(tab&&!tab.closest('#tab-editor')))){
      event.preventDefault();event.stopImmediatePropagation();
      destination=tab;
      discard.hidden=!!mode;
      note.textContent=mode?'为避免丢失修改，请先保存文件，再切换编辑模式。':'放弃修改后将离开编辑器。需要保留修改时，请先返回编辑器保存。';
      if(!unsaved.open)unsaved.showModal();
      return;
    }
    if(tab?.closest('#tab-filemanager')&&scroll){
      requestAnimationFrame(()=>{
        if(scroll.path===q('#path-input').value)list.scrollTo(scroll.left,scroll.top);
      });
    }
  },true);
  host.addEventListener('nf-save-error',()=>{pending=null});
  host.addEventListener('nf-saved',()=>{
    if(!pending||pending.editor!==host.firstElementChild)return;
    const area=q('#editor-textarea');
    baseline=pending.text;
    mark(area?area.value!==baseline:revision!==pending.revision);
    pending=null;
    if(!dirty&&unsaved.open)unsaved.close();
  });
  host.addEventListener('input',e=>{
    if(e.target.id==='editor-textarea')mark(e.target.value!==baseline);
  });
  function hexChange(e){
    const target=e.target.closest('.hexview,.textview');
    if(!target)return;
    if(e.type==='keydown'&&(e.ctrlKey||e.metaKey||e.altKey||
      !(e.key==='Delete'||e.key==='Backspace'||(target.matches('.hexview')?/^[a-f0-9]$/i.test(e.key):e.key.length===1))))return;
    revision++;mark(true);
  }
  for(const type of ['keydown','cut','paste'])host.addEventListener(type,hexChange,true);
  function decorate(){
    const editor=host.querySelector('.editor-container'), tools=editor?.querySelector('.cbi-page-actions');
    empty.hidden=!!editor;
    if(!tools||tools.querySelector('.nf-name'))return;
    const path=message.textContent.slice(message.textContent.indexOf('/'));
    const name=make('div','nf-name',null);
    const back=button(name,'up','返回',()=>q('#tab-filemanager a').click(),true);
    back.classList.add('nf-editor-back');
    back.title='返回文件列表';
    const desc=make('div','',name);
    make('strong','',desc,path.split('/').pop());
    make('small','',desc,path).title=path;
    tools.prepend(name);
    const area=q('#editor-textarea'), lines=q('#toggle-line-numbers');
    baseline=area?.value;pending=null;mark(false);
    const mode=q('#toggle-hex-mode')||q('#toggle-text-mode');
    if(mode)mode.textContent=area?'十六进制':'返回文本';
    const foot=make('div','nf-editor-foot',editor);
    make('span','',foot,area?'纯文本':'十六进制 · 每行 16 字节');
    if(!area)return;
    area.spellcheck=false;
    const pos=make('span','',foot);
    let prev=-1,total=0;
    function update(e){
      if(!total||e?.type==='input'){total=area.value.split('\n').length;prev=-1}
      const at=area.selectionDirection==='backward'?area.selectionStart:area.selectionEnd;
      if(at===prev)return;
      prev=at;
      const before=area.value.slice(0,at);
      pos.textContent='第 '+before.split('\n').length+' 行，第 '+(at-before.lastIndexOf('\n'))+' 列　共 '+total+' 行';
    }
    for(const event of ['input','keyup','click','select','selectionchange'])area.addEventListener(event,update);
    update();
    if(lines){
      lines.textContent='行号';
      const sync=()=>lines.setAttribute('aria-pressed',String(q('#line-numbers').style.display!=='none'));
      lines.addEventListener('click',sync);
      if(q('#line-numbers').style.display==='none'&&total<10000)lines.click();
      sync();
    }
  }
  new MutationObserver(decorate).observe(host,{childList:true});
  new MutationObserver(()=>{
    const full=message.textContent, start=full.indexOf('/');
    const title=q('.nf-name strong'),sub=q('.nf-name small');
    if(title&&start>=0){sub.title=sub.textContent=full.slice(start);title.textContent=full.split('/').pop()}
  }).observe(message,{childList:true,characterData:true,subtree:true});
  decorate();
  const form=q('#settings-form');
  if(form){
    const current=q('#currentDirectory-input').parentNode;
    const advanced=make('details','nf-advanced',null);
    make('summary','',advanced,'高级布局参数');
    make('p','',advanced,'浏览区和编辑器自动适应窗口大小，固定宽高仅用于原版布局。');
    const grid=make('div','nf-fields',advanced);
    for(const input of [...form.querySelectorAll('input')]){
      const row=input.parentNode,label=row.querySelector('label');
      if(label){label.htmlFor=input.id;label.textContent=label.textContent.replace(/[：:]$/,'')}
      if(row!==current)grid.append(row);
    }
    current.classList.add('nf-start');
    current.querySelector('label').prepend(icon('folder'));
    make('small','',current,'打开文件管理器时默认进入此目录，请填写已有目录的完整路径。');
    current.after(advanced);
    const actions=form.querySelector('.cbi-page-actions');
    const heading=q('#content-settings h3');
    if(heading&&actions){
      actions.prepend(heading);
      form.prepend(actions);
    }
  }
  const progress=q('#status-progress');
  const modal=make('dialog','nf-form',root);
  modal.setAttribute('aria-label','文件操作');
  const restore=()=>{if(modal.open){modal.close();anchor.replaceWith(bar)}};
  const anchor=document.createComment('status');
  function cancel(){
    status.textContent=idle;progress.replaceChildren();restore();selection();
  }
  modal.oncancel=e=>{e.preventDefault();cancel()};
  new MutationObserver(()=>{
    const fields=[...status.querySelectorAll('input[type=text]')];
    if(!fields.length){restore();return}
    if(modal.open||typeof modal.showModal!=='function')return;
    try{modal.showModal()}catch(e){return}
    bar.replaceWith(anchor);modal.append(bar);
    fields.forEach((input,i)=>{
      const title=fields.length===1?input.placeholder:['名称','权限','所有者','用户组'][i];
      input.setAttribute('aria-label',title);
      input.before(make('span','nf-caption',null,title));
    });
    const back=button(null,null,'取消',cancel,true);
    progress.prepend(back);
    fields[0].focus();
  }).observe(status,{childList:true});
}
