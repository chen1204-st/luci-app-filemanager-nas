function mountNasHelp(root) {
  const pane=root.querySelector('#content-help');
  if(!pane||pane.querySelector('.nf-guide'))return;
  const topics=[
    ['浏览目录','M3 6h7l2 2h9v12H3z M3 11h18',
      '点击文件夹名称进入目录。点击路径中的任一级可直接返回，也可以用“输入路径”跳转到指定目录。'],
    ['查找文件','M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0zm-2 5 6 6',
      '输入部分名称可筛选当前目录中的文件和文件夹。搜索范围不含子目录，清空搜索框即可恢复列表并启用全选。'],
    ['右键菜单','M4 3l6 17 3-7 7-3z M14 14l6 6',
      '右键点击项目或点击“⋯”查看可用操作，如编辑属性、创建副本或下载。菜单只作用于点中的这一项。'],
    ['编辑文件','M4 20l4-1L21 6l-3-3L5 16zM15 6l3 3',
      '点击文件名打开编辑器。修改配置文件时用文本模式，查看或修改原始字节时用十六进制模式。编辑前建议先下载备份。'],
    ['设置起始目录','M4 7h5m4 0h7M4 17h9m4 0h3M9 5h4v4H9zM13 15h4v4h-4z',
      '在“设置”中将“当前目录”改为已有目录的完整路径，例如 /mnt，保存后下次打开文件管理器就会进入该目录。'],
    ['删除文件或目录','M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
      '删除单项可用右键菜单。批量删除时，先勾选项目，再点击“删除选定”。确认前请核对路径和数量，删除目录会一并删除其中的内容。']
  ];
  const guide=document.createElement('div');
  guide.className='nf-guide';
  function add(parent,tag,text){
    const el=document.createElement(tag);
    if(text)el.textContent=text;
    parent.append(el);
    return el;
  }
  add(guide,'h2','使用指南');
  const grid=add(guide,'div');
  grid.className='nf-guide-grid';
  for(const [title,d,body] of topics){
    const section=add(grid,'section'), heading=add(section,'h3',title);
    const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
    svg.setAttribute('viewBox','0 0 24 24');
    svg.setAttribute('aria-hidden','true');
    const path=document.createElementNS(svg.namespaceURI,'path');
    path.setAttribute('d',d);
    svg.append(path);
    heading.prepend(svg);
    add(section,'p',body);
  }
  if(pane.textContent.trim()){
    const original=add(guide,'details');
    add(original,'summary','查看英文原文');
    const content=add(original,'div');
    content.lang='en';
    content.append(...pane.childNodes);
  }
  add(guide,'p','NAS 文件管理器 2.0.0 · 基于 OpenWrt LuCI 开发 · 本软件使用小米 MiSans 字体');
  pane.append(guide);
}
