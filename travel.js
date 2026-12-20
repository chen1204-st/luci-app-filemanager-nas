function mountTravel(root,{q,make,icon,button,nav,sidebar,navTo,table,input,getCurrent}){
  const paths=[], pane=sidebar.parentElement;
  let index=-1, pending=-1, timeout;
  const drawer=button(null,'list','常用目录',()=>toggle(!pane.classList.contains('nf-open-side')));
  drawer.classList.add('nf-fold');
  drawer.setAttribute('aria-expanded','false');
  sidebar.id='nf-places';
  drawer.setAttribute('aria-controls',sidebar.id);
  function arrow(delta,label){
    const b=button(null,'up',label,()=>travel(delta));
    b.querySelector('svg').style.transform='rotate('+(delta*90)+'deg)';
    b.classList.add('nf-history');
    b.setAttribute('aria-keyshortcuts',delta<0?'Alt+ArrowLeft':'Alt+ArrowRight');
    return b;
  }
  const prev=arrow(-1,'后退'),next=arrow(1,'前进');
  nav.prepend(drawer,prev,next);
  const shade=make('div','nf-dim',pane);
  function toggle(open){
    pane.classList.toggle('nf-open-side',open);
    drawer.setAttribute('aria-expanded',String(open));
    if(open)sidebar.querySelector('button')?.focus();
    else if(sidebar.contains(document.activeElement))drawer.focus();
  }
  shade.addEventListener('click',()=>toggle(false));
  sidebar.addEventListener('click',e=>{
    if(e.target.closest('button')&&pane.classList.contains('nf-open-side'))toggle(false);
  });
  root.addEventListener('focusin',e=>{
    if(pane.classList.contains('nf-open-side')&&!sidebar.contains(e.target)&&e.target!==drawer)toggle(false);
  });
  new ResizeObserver(()=>{
    if(pane.classList.contains('nf-open-side')&&!drawer.offsetWidth)toggle(false);
  }).observe(drawer);
  function sync(){
    prev.disabled=index<1||pending>=0;
    next.disabled=index>=paths.length-1||pending>=0;
  }
  function travel(delta){
    if((delta<0?prev:next).disabled)return;
    pending=index+delta;
    sync();
    timeout=setTimeout(()=>{pending=-1;sync()},8000);
    navTo(paths[pending]);
  }
  function canTravel(e){
    return root.isConnected&&pane.offsetWidth&&!e.defaultPrevented&&!e.isComposing&&
      !document.querySelector('dialog[open],.modal.show')&&!nav.classList.contains('nf-writing')&&
      !e.target.closest?.('input,textarea,select,[contenteditable=true]');
  }
  document.addEventListener('keydown',e=>{
    if(!root.isConnected||!pane.offsetWidth)return;
    if(pane.classList.contains('nf-open-side')){
      if(e.key==='Escape'){e.preventDefault();toggle(false)}
      return;
    }
    if(!e.altKey||e.ctrlKey||e.shiftKey||e.metaKey||!canTravel(e))return;
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();
      if(!e.repeat)travel(e.key==='ArrowLeft'?-1:1);
    }
  });
  for(const type of ['mousedown','mouseup','auxclick']){
    pane.addEventListener(type,e=>{
      if((e.button!==3&&e.button!==4)||!canTravel(e)||pane.classList.contains('nf-open-side'))return;
      e.preventDefault();
      if(type==='mousedown')travel(e.button===3?-1:1);
    });
  }
  return function recordDirectory(){
    const path=getCurrent();
    if(!path||paths[index]===path)return;
    if(pending>=0&&paths[pending]===path)index=pending;
    else{
      paths.splice(index+1);
      paths.push(path);
      if(paths.length>100)paths.shift();
      index=paths.length-1;
    }
    clearTimeout(timeout);
    pending=-1;
    sync();
  };
}
