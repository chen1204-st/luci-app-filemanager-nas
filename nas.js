// 附加到原 LuCI 模块末尾，保留原生 RPC、事件和权限检查。
function mountNas(root) {
  if(root.dataset.nas) return;

  const q=s=>root.querySelector(s), make=(tag,cls,parent,label)=>{
    const el=document.createElement(tag);el.className=cls;
    if(label!=null) el.textContent=label;
    if(parent) parent.append(el);
    return el;
  };
  const shapes={
    cut:'M7 9a3 3 0 1 0-2 0 3 3 0 0 0 2 0M7 21a3 3 0 1 0-2 0 3 3 0 0 0 2 0M8 8l13 12M8 16L21 4',paste:'M8 5H5v16h14V5h-3M9 3h6v4H9zM9 12h6m-6 4h4',
    download:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',drive:'M3 14l2-9h14l2 9v5H3z M3 14h18 M7 16.5h1 M11 16.5h1',
    folder:'M3 6a1 1 0 0 1 1-1h6l2 2h8a1 1 0 0 1 1 1v11H3z M3 10h18',
    upload:'M12 16V3m-5 5 5-5 5 5M4 15v5h16v-5',
    plus:'M12 5v14M5 12h14', file:'M6 3h8l4 4v14H6zM14 3v5h4M9 14h6m-3-3v6',
    up:'M5 11l7-7 7 7M12 4v16',refresh:'M20 10a8 8 0 1 0-1 7M20 4v6h-6',
    grid:'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z',
    list:'M4 6h1m4 0h11M4 12h1m4 0h11M4 18h1m4 0h11',
    search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0zm-2 5 6 6',
    star:'M12 3l3 6 6 1-4.5 4.5 1 6L12 18l-5.5 2.5 1-6L3 10l6-1z',
    edit:'M4 20l4-1L21 6l-3-3L5 16zM15 6l3 3',
    copy:'M9 9h11v12H9zM15 6V3H4v12h2',trash:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
    dots:'M5 12h.2m6.7 0h.2m6.7 0h.2',path:'M8 7l-5 5 5 5M16 7l5 5-5 5',
    home:'M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10', config:'M4 6h6m4 0h6M4 18h10m4 0h2M4 12h2m4 0h10M10 4h4v4h-4zM6 10h4v4H6zm8 6h4v4h-4z'
  };
  function icon(id){
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
    const path=document.createElementNS(svg.namespaceURI,'path');path.setAttribute('d',shapes[id]);svg.append(path);return svg;
  }
  function button(parent,id,title,fn,show=false){
    const b=make('button','nf-btn',parent);b.type='button';b.title=title;b.setAttribute('aria-label',title);
    if(id)b.append(icon(id));if(show)b.append(document.createTextNode(title));
    b.addEventListener('click',fn);return b;
  }
  const pane=q('#content-filemanager'), table=q('#file-table'), box=q('#file-list-container'),
    input=q('#path-input'), go=q('#go-button'), head=q('.file-manager-header'),
    tabs=q('.cbi-tabmenu'), bar=q('#status-bar'), actions=q('#content-filemanager>.cbi-page-actions');
  if(!pane||!box||!actions||!table||!input||!tabs||!head?.querySelector('h2')||!go||!bar)return;
  root.dataset.nas='1';
  const css=make('style','',root);css.textContent=NAS_STYLE();
  head.querySelector('h2').textContent='NAS 文件管理器';
  head.querySelector('h2').prepend(icon('folder'));
  const browseTab=q('#tab-filemanager a');if(browseTab)browseTab.textContent='浏览';
  const sidebar=make('aside','nf-side',pane), tools=make('div','nf-tools',pane),
    nav=make('div','nf-nav',pane), crumbs=make('div','nf-crumbs',nav);
  let current=currentPath||'/',lastPath='',view='grid';
  const addresses=[];
  const navTo=path=>{input.value=path;go.click()};
  function shortcut(name,path,id){
    const a=button(sidebar,id,name,()=>navTo(path),true);a.title=path;addresses.push([a,path]);
  }
  make('div','nf-section',sidebar,'文件位置');
  shortcut('根目录','/','drive');shortcut('存储空间','/vol1','folder');shortcut('挂载目录','/mnt','folder');
  make('div','nf-section',sidebar,'常用目录');
  shortcut('主目录','/root','home');shortcut('系统配置','/etc','config');shortcut('临时目录','/tmp','folder');
  const original=Array.from(actions.querySelectorAll('button'));
  original.forEach((b,i)=>{b.prepend(icon(['upload','plus','file','trash'][i]||'file'))});
  tools.append(actions);
  const searchWrap=make('label','nf-search',tools);searchWrap.append(icon('search'));
  const search=make('input','',searchWrap);search.type='search';search.placeholder='搜索当前目录';search.setAttribute('aria-label',search.placeholder);
  const views=make('div','nf-views',tools);
  const list=button(views,'list','列表视图',()=>setView('list')),grid=button(views,'grid','图标视图',()=>setView('grid'));
  function setView(mode){
    view=mode;root.dataset.layout=mode;
    list.setAttribute('aria-pressed',String(mode==='list'));grid.setAttribute('aria-pressed',String(mode==='grid'));
    box.scrollTop=0;hide();
    try{localStorage.setItem('luci-fmnas-layout',mode)}catch(e){}
  }
  const back=button(nav,'up','上一级',()=>navTo(current.replace(/\/[^/]+\/?$/,'')||'/'));
  nav.prepend(back);
  button(nav,'refresh','刷新',()=>navTo(current));
  nav.append(crumbs);
  const address=make('div','nf-address',nav);address.append(input,go);
  const editPath=button(nav,'path','输入路径',()=>toggleAddress(!nav.classList.contains('nf-writing')));
  function toggleAddress(on){
    nav.classList.toggle('nf-writing',on);editPath.setAttribute('aria-pressed',String(on));
    if(on){input.value=current;input.focus();input.select()}else input.value=current;
  }
  input.addEventListener('keydown',e=>{if(e.key==='Escape')toggleAddress(false)});
  const total=make('span','nf-total',bar);
  bar.prepend(total);
  const status=q('#status-info'),idle=status?.textContent;
  function selection(){
    const count=table.querySelectorAll('.select-checkbox:checked').length;
    if(status&&(status.textContent===idle||status.dataset.selection===status.textContent)){
      status.textContent=count?'已选中 '+count+' 项':idle;
      status.dataset.selection=status.textContent;
    }
  }
  table.addEventListener('change',()=>queueMicrotask(selection));
  const empty=make('div','nf-empty',box);
  const menu=make('div','nf-menu',root);menu.hidden=true;
  function hide(){menu.hidden=true;menu.replaceChildren()}
  const recordDirectory=mountTravel(root,{q,make,icon,button,nav,sidebar,navTo,table,input,getCurrent:()=>current});
  const ops=mountOps(root,{q,make,icon,button,box,actions,navTo,menu,hide,table,pane});
  function showMenu(row,x,y){
    hide();
    const link=row.querySelector('td a');
    if(link)button(menu,'folder','打开',()=>{hide();if(row.isConnected)link.click()},true);
    ops.items(row);
    for(const [sel,id,title] of [['edit','edit','编辑属性'],['duplicate','copy','创建副本'],['download','download','下载'],['delete','trash','删除']]){
      const original=row.querySelector('.'+sel+'-button');
      if(original){
        if(sel==='delete')make('hr','',menu);
        const b=button(menu,id,title,()=>{hide();if(row.isConnected&&row.contains(original))original.click()},true);
        if(sel==='delete')b.classList.add('nf-danger');
      }
    }
    menu.hidden=false;
    menu.style.left=Math.max(5,Math.min(x,window.innerWidth-menu.offsetWidth-10))+'px';
    menu.style.top=Math.max(5,Math.min(y,window.innerHeight-menu.offsetHeight-8))+'px';
    menu.firstElementChild?.focus({preventScroll:true});
  }
  menu.addEventListener('focusout',e=>{if(!menu.contains(e.relatedTarget))hide()});
  root.addEventListener('keydown',e=>{if(e.key==='Escape')hide()});
  box.addEventListener('scroll',hide,{passive:true});
  table.addEventListener('contextmenu',e=>{
    const row=e.target.closest('tr[data-file-path]');if(!row||row.querySelector('[colspan]')||e.target.closest('input,textarea'))return;
    e.preventDefault();showMenu(row,e.clientX,e.clientY);
  });
  function filter(){
    hide();const word=search.value.trim().toLowerCase();let n=0,all=0;
    for(const row of table.querySelectorAll('tbody tr[data-file-path]')){
      if(row.querySelector('[colspan]'))continue;
      all++;row.hidden=!!word&&!row.cells[0].textContent.toLowerCase().includes(word);
      if(!row.hidden)n++;
      else row.querySelector('input.select-checkbox:checked')?.click();
    }
    const check=q('#select-all-checkbox');if(check){check.disabled=!!word;check.title=word?'请先清空搜索再全选':'全选'}
    total.textContent=word?n+' / '+all+' 项':all+' 项';
    empty.hidden=!!n;empty.textContent=word?'没有匹配的文件':'此目录为空';
  }
  q('#delete-selected-button')?.addEventListener('click',e=>{
    const visible=new Set(Array.from(table.querySelectorAll('tr:not([hidden]) .select-checkbox:checked'),c=>c.dataset.filePath));
    if(visible.size!==selectedItems.size||Array.from(selectedItems).some(x=>!visible.has(x))){
      e.stopImmediatePropagation();e.preventDefault();q('#status-info').textContent='选中项已变化，请刷新后重新选择。';
    }
  },true);
  search.addEventListener('input',filter);
  function paint(){
    const rows=table.querySelectorAll('tbody tr[data-file-path]');
    for(const row of rows){
      if(!row.cells.length||row.dataset.nf)continue;row.dataset.nf='1';
      if(row.cells[0].hasAttribute('colspan')){row.classList.add('nf-parent');continue}
      const name=row.dataset.filePath.split('/').pop();row.cells[0].title=name;
      if(row.dataset.fileType==='file'){
        const ext=name.split('.').pop().toLowerCase();
        row.dataset.kind=['js','json','sh','yaml','toml','py','conf','yml','lua','xml','css','html'].includes(ext)?'code':
          ['zip','gz','tgz','tar','rar','7z','apk','ipk'].includes(ext)?'package':
          ['png','jpeg','jpg','gif','webp','svg'].includes(ext)?'photo':'document';
      }
      const last=row.cells[row.cells.length-1];
      for(const [sel,id] of [['edit','edit'],['duplicate','copy'],['download','download'],['delete','trash']]){
        const a=last.querySelector('.'+sel+'-button');if(a){
          a.replaceChildren(icon(id));a.tabIndex=0;a.setAttribute('role','button');a.setAttribute('aria-label',a.title);
          a.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();a.click()}};
        }
      }
      const more=button(last,'dots','更多操作',e=>{e.stopPropagation();const r=more.getBoundingClientRect();showMenu(row,r.left,r.bottom)});
      more.classList.add('nf-more');
    }
    current=currentPath||'/';
    if(current!==lastPath){search.value='';box.scrollTop=0;lastPath=current}
    if(!nav.classList.contains('nf-writing')||current===input.value)toggleAddress(false);
    for(const [a,p] of addresses)a.classList.toggle('nf-active',current===p||p!=='/'&&current.startsWith(p+'/'));
    back.disabled=current==='/';crumbs.replaceChildren();let prefix='';
    button(crumbs,null,'根目录',()=>navTo('/'),true);
    for(const part of current.split('/').filter(Boolean)){
      prefix+='/'+part;const dest=prefix;
      make('span','',crumbs,'›');button(crumbs,null,part,()=>navTo(dest),true);
    }
    crumbs.scrollLeft=crumbs.scrollWidth;
    filter();selection();recordDirectory();
  }
  let pending=false;
  const observer=new MutationObserver(records=>{
    if(pending||!records.some(r=>r.target===table||r.target.tagName==='TBODY'))return;
    pending=true;requestAnimationFrame(()=>{pending=false;paint()});
  });
  observer.observe(table,{childList:true,subtree:true});
  try{if(localStorage.getItem('luci-fmnas-layout')==='list')view='list'}catch(e){}
  setView(view);paint();
  mountNasExtras(root,{q,make,icon,button,bar,status,idle,selection});
  new MutationObserver(()=>mountNasHelp(root)).observe(q('#content-help'),{childList:true});
  mountNasHelp(root);
}
