// 使用页面内模态框，只有明确按下删除并通过二次检查才继续原操作。
function nasDeleteDialog(paths,batch) {
  const host=document.querySelector('#file-manager-container[data-nas]');
  if(nasBusy){nasToast('请等待当前文件操作完成');return false}
  if(!host||!paths.length||host.querySelector('.nf-dialog'))return false;
  const origin=currentPath;
  const rows=new Map();
  for(const row of host.querySelectorAll('#file-table tbody tr[data-file-path]:not([hidden]):not(.nf-parent)')){
    rows.set(row.dataset.filePath,row);
  }
  if(paths.some(p=>!rows.has(p)||!p||p==='/'))return false;
  const modal=document.createElement('dialog');
  if(typeof modal.showModal!=='function')return false;
  modal.className='nf-dialog';
  modal.setAttribute('aria-labelledby','nf-delete-title');
  modal.setAttribute('aria-describedby','nf-delete-warning');
  modal.innerHTML=`<div class="nf-dialog-top">
    <span class="nf-danger-mark"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18M9 6V3h6v3M6 6l1 14h10l1-14M10 10v6m4-6v6"/></svg></span>
    <div><h3 id="nf-delete-title"></h3><p id="nf-delete-warning">删除后无法从回收站恢复。</p></div>
    <button type="button" class="nf-close" aria-label="关闭"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M6 18 18 6"/></svg></button>
  </div>
  <ul class="nf-delete-list" aria-label="待删除项目"></ul>
  <div class="nf-dialog-actions"><button type="button" autofocus class="nf-cancel">取消</button><button type="button" class="nf-confirm">删除</button></div>`;
  const list=modal.querySelector('ul');
  const kind=p=>({directory:'文件夹',symlink:'符号链接'})[rows.get(p).dataset.fileType]||'文件';
  modal.querySelector('h3').textContent=paths.length===1?'删除'+kind(paths[0])+'？':'删除选中的 '+paths.length+' 项？';
  for(const path of paths){
    const li=document.createElement('li'), label=document.createElement('bdi'), detail=document.createElement('bdi');
    label.textContent=path.split('/').pop();detail.textContent=path;
    li.className=rows.get(path).dataset.fileType==='directory'?'is-folder':'is-file';
    li.append(label,detail);list.append(li);
  }
  const cancel=modal.querySelector('.nf-cancel'),confirmButton=modal.querySelector('.nf-confirm');
  if(paths.length>1)confirmButton.textContent='删除 '+paths.length+' 项';
  const previous=document.activeElement;
  const title=modal.querySelector('h3');
  title.textContent=paths.length===1?'删除'+kind(paths[0])+'「'+paths[0].split('/').pop()+'」？':'删除选中的 '+paths.length+' 项？';
  title.title=paths.join('\n');
  if(paths.length===1)list.remove();
  else{
    const more=document.createElement('details');
    const summary=document.createElement('summary');summary.textContent='查看明细';
    list.replaceWith(more);more.append(summary,list);
  }
  confirmButton.textContent='确认删除';
  host.append(modal);
  return new Promise(resolve=>{
    let done=false;
    function finish(accepted){
      if(done)return;
      done=true;
      const valid=host.querySelector('#content-filemanager').offsetWidth>0&&origin===currentPath&&paths.every(p=>{
        const row=rows.get(p);
        return row.isConnected&&!row.hidden&&row.dataset.filePath===p&&
          (!batch||(selectedItems.has(p)&&row.querySelector('.select-checkbox:checked')));
      })&&(!batch||paths.length===selectedItems.size);
      document.removeEventListener('keydown',stop);modal.close();modal.remove();
      if(modal.contains(document.activeElement)&&previous?.isConnected)previous.focus({preventScroll:true});
      if(accepted&&!valid)host.querySelector('#status-info').textContent='目录或选中项已变化，已取消删除。';
      resolve(accepted&&valid);
    }
    cancel.onclick=modal.querySelector('.nf-close').onclick=()=>finish(false);
    confirmButton.onclick=()=>finish(true);
    modal.oncancel=e=>{e.preventDefault();finish(false)};
    const stop=e=>{if(e.key==='Escape')finish(false)};
    document.addEventListener('keydown',stop);
    modal.onclose=()=>{document.removeEventListener('keydown',stop);finish(false)};
    modal.showModal();cancel.focus({preventScroll:true});
  });
}
