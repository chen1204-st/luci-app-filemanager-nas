function nasToast(text,error=false){
  const root=document.querySelector('#file-manager-container[data-nas]');
  if(!root)return;
  let stack=root.querySelector('.nf-notices');
  if(!stack){stack=document.createElement('div');stack.className='nf-notices';root.append(stack)}
  const n=document.createElement('div'),msg=document.createElement('span'),close=document.createElement('button');
  n.className=error?'nf-fail':'nf-ok';n.setAttribute('role',error?'alert':'status');
  msg.textContent=text;close.type='button';close.textContent='×';close.setAttribute('aria-label','关闭消息');
  close.onclick=()=>n.remove();n.append(msg,close);stack.append(n);
  if(!error)setTimeout(()=>n.remove(),3000);
}
var nasBusy;
async function nasRemove(paths){
  nasBusy=true;
  const failed=[];
  for(const path of paths){
    try{await fs.remove(path)}catch(e){failed.push(path+' · '+e.message)}
  }
  nasBusy=false;
  nasToast('已删除 '+(paths.length-failed.length)+' 项'+(failed.length?'，失败 '+failed.length+' 项\n'+failed.join('\n'):''),!!failed.length);
}
function nasUpload(files,dir){
  document.querySelector('#file-manager-container[data-nas]')?.dispatchEvent(new CustomEvent('nf-upload',{detail:{files,dir}}));
}
function mountOps(root,{q,make,icon,button,box,actions,navTo,menu,hide,table,pane}){
  let cut=[];
  const leaf=p=>p.split('/').pop();
  const valid=p=>p.startsWith('/')&&p!=='/'&&!p.split('/').some(n=>n==='..'||n==='.');
  const chosen=()=>[...table.querySelectorAll('tbody tr:not([hidden]):not(.nf-parent) .select-checkbox:checked')].map(c=>c.dataset.filePath).filter(p=>p&&valid(p));
  const paste=button(actions,'paste','粘贴',move,true);
  paste.classList.add('action-button');
  const clear=button(actions,null,'取消剪切',()=>copyCut([]),true);
  function copyCut(paths){
    if(nasBusy)return;
    cut=paths;
    paste.hidden=clear.hidden=!cut.length;
    paste.lastChild.textContent='粘贴 ('+cut.length+')';
    paste.title=cut.join('\n');
    if(cut.length)nasToast('已剪切 '+cut.length+' 项，请进入目标目录粘贴');
  }
  copyCut([]);
  async function move(){
    if(!cut.length||nasBusy)return;
    const dir=currentPath,remaining=[],errors=[];
    nasBusy=true;paste.disabled=true;
    for(const path of cut){
      const dest=joinPath(dir,leaf(path));
      try{
        if(!valid(path)||!valid(dest)||dest===path||dest.startsWith(path+'/'))throw Error('请选择其他目标目录');
        if((await getFileList(dir)).some(f=>f.name===leaf(path)))throw Error('目标已存在，未覆盖');
        const r=await fs.exec('mv',['-nT',path,dest]);
        if(r.code!==0)throw Error(r.stderr||'无法移动');
        if((await getFileList(path.slice(0,path.lastIndexOf('/'))||'/')).some(f=>f.name===leaf(path)))throw Error('源文件仍在，请核对目标');
      }catch(e){remaining.push(path);errors.push(leaf(path)+' · '+e.message)}
    }
    const count=cut.length-remaining.length;
    nasBusy=false;paste.disabled=false;copyCut(remaining);
    if(count){nasToast('已移动 '+count+' 项');if(dir===currentPath)navTo(dir)}
    if(errors.length)nasToast(errors.join('\n'),true);
  }
  async function copyPath(path){
    try{
      if(navigator.clipboard)await navigator.clipboard.writeText(path);
      else{
        const a=make('textarea','nf-clip',root);a.value=path;a.select();
        try{if(!document.execCommand('copy'))throw Error()}finally{a.remove()}
      }
      nasToast('已复制路径');
    }catch(e){nasToast('请选中并复制路径\n'+path,true)}
  }
  function items(row){
    const path=row.dataset.filePath;
    make('hr','',menu);
    const item=(id,title,fn,key)=>{
      const b=button(menu,id,title,()=>{hide();if(row.isConnected)fn()},true);
      if(key)make('small','',b,key);
    };
    item('path','复制路径',()=>copyPath(path),'Ctrl ⇧ C');
    const selected=chosen(),group=selected.includes(path)?selected:[path];
    item('cut',group.length>1?'剪切 '+group.length+' 项':'剪切',()=>copyCut(group),'Ctrl X');
    if(cut.length)item('paste','粘贴到当前目录',move,'Ctrl V');
    make('hr','',menu);
  }
  document.addEventListener('keydown',e=>{
    if(!pane.offsetWidth||(!e.ctrlKey&&!e.metaKey)||e.altKey||e.target.closest('input,textarea,select,[contenteditable=true]')||root.querySelector('dialog[open]')||window.getSelection()?.toString())return;
    const paths=chosen(),key=e.key.toLowerCase();
    if(key==='x'&&paths.length)copyCut(paths);
    else if(key==='v'&&cut.length)move();
    else if(key==='c'&&e.shiftKey&&paths.length)copyPath(paths.join('\n'));
    else return;
    e.preventDefault();hide();
  });
  const panel=make('div','nf-transfer',root),label=make('strong','',panel),detail=make('span','',panel),progress=make('progress','',panel);
  progress.max=100;panel.hidden=true;
  root.addEventListener('nf-upload',async({detail:{files,dir}})=>{
    if(!files.length)return;
    if(nasBusy){nasToast('请等待当前任务完成',true);return}
    nasBusy=true;panel.hidden=false;const failed=[];
    for(let i=0;i<files.length;i++){
      const file=files[i];progress.value=0;
      label.textContent='正在上传　'+(i+1)+' / '+files.length;
      detail.textContent=file.name;
      try{
        if(!file.name||file.name.includes('/')||['.','..'].includes(file.name))throw Error('无效文件名');
        if((await getFileList(dir)).some(f=>f.name===file.name))throw Error('同名文件已跳过');
        const tmp='.fm-upload-'+Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-');
        const source=joinPath(dir,tmp);
        try{
          await uploadFile(source,file,p=>progress.value=p);
          const result=await fs.exec('mv',['-nT',source,joinPath(dir,file.name)]);
          if(result.code!==0)throw Error(result.stderr||'上传文件移动失败');
          if((await getFileList(dir)).some(f=>f.name===tmp))throw Error('目标已存在，未覆盖');
        }catch(e){
          if((await getFileList(dir)).some(f=>f.name===tmp))await fs.remove(source);
          throw e;
        }
      }catch(e){failed.push(file.name+' · '+e.message)}
    }
    nasBusy=false;panel.hidden=true;
    nasToast('已上传 '+(files.length-failed.length)+' 项'+(failed.length?'\n'+failed.join('\n'):''),!!failed.length);
    if(currentPath===dir)navTo(dir);
  });
  const drop=make('div','nf-drop',box,'松开以上传文件到当前目录');
  drop.hidden=true;
  for(const type of ['dragenter','dragover','dragleave','drop'])pane.addEventListener(type,e=>{
    if(!Array.from(e.dataTransfer.types).includes('Files'))return;
    e.preventDefault();e.stopImmediatePropagation();
    if(type==='dragleave'){if(!pane.contains(e.relatedTarget))drop.hidden=true;return}
    if(type!=='drop'){drop.hidden=false;return}
    drop.hidden=true;
    if([...e.dataTransfer.items].some(i=>i.webkitGetAsEntry?.()?.isDirectory))return nasToast('请单独拖入文件，暂不支持文件夹',true);
    nasUpload([...e.dataTransfer.files],currentPath);
  },true);
  return {items};
}
