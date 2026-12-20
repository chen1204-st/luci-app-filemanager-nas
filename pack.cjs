// Build the complete LuCI module from vendored upstream files. No router needed.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=process.argv[2],font=process.argv[3],license=process.argv[4];
if(!root||!font||!license||fs.existsSync(root))throw Error('Usage: node pack.cjs NEW_DIRECTORY Regular.woff2 MiSans-license.pdf');
const read=f=>fs.readFileSync('upstream/'+f,'utf8').replace(/\r\n/g,'\n');
function put(name,contents){
  const dest=path.join(root,name);
  fs.mkdirSync(path.dirname(dest),{recursive:true});
  fs.writeFileSync(dest,contents,{flag:'wx'});
}
const zh={};
for(const entry of read('po/zh_Hans/filemanager.po').split(/\n\s*\n/)){
  const pair=entry.match(/^msgid (".*"(?:\n".*")*)\nmsgstr (".*"(?:\n".*")*)/m);
  if(!pair)continue;
  const [a,b]=pair.slice(1).map(s=>s.split('\n').map(l=>JSON.parse(l)).join(''));
  if(a&&b)zh[a]=b;
}
if(!zh.Actions||Object.keys(zh).length<80)throw Error('Incomplete translations');
const src='htdocs/luci-static/resources/view/system/',dst='www/luci-static/resources/view/system/';
let js=read(src+'filemanager.js');
function edit(from,to,count=1){
  let seen=0;
  js=js.replace(from,()=>{seen++;return to});
  if(seen!==count)throw Error('Unexpected upstream: '+from+' ('+seen+')');
}
edit(/view\.system\.filemanager\./g,'view.system.fmnas.',3);
edit("'/etc/config/filemanager'","'/etc/config/filemanager_nas'");
// Keep the six sortable columns intact. Selection belongs before the name.
const selectHeader=js.match(/E\('input', \{\s*'type': 'checkbox',\s*'id': 'select-all-checkbox',[\s\S]*?\}\),/)[0];
edit(selectHeader,'');
edit(/_\('Name'\),\s*(?=E\('button')/,selectHeader.replace("'style': 'margin-right: 5px;'", "'aria-label': '全选'")+" _('Name'), ");
edit('actions.push(checkbox);',"checkbox.setAttribute('aria-label', '选择 ' + file.name);");
edit("E('td', {}, [nameLink])","E('td', {}, [E('span', {class: 'nf-entry'}, [checkbox, nameLink])])");
edit('return viewContainer;', 'requestAnimationFrame(()=>mountNas(viewContainer)); return viewContainer;');
edit(/\thandleDeleteSelected\(\) \{[\s\S]*?\n\t\},/,`\tasync handleDeleteSelected() {
    const paths=Array.from(selectedItems);
    if(!paths.length||!await nasDeleteDialog(paths,true))return;
    await nasRemove(paths);
    selectedItems.clear();
    this.updateDeleteSelectedButton();
    await this.loadFileList(currentPath);
    this.initResizeableColumns();
  },`);
edit(/\thandleDeleteFile\(filePath, fileInfo\) \{[\s\S]*?\n\t\},/,`\tasync handleDeleteFile(filePath) {
    if(!await nasDeleteDialog([filePath],false))return;
    await nasRemove([filePath]);
    await this.loadFileList(currentPath);
    this.initResizeableColumns();
  },`);
edit(/self\.uploadFiles\(files\);/g,'nasUpload(Array.from(files), currentPath);',2);
edit(/\tuploadFiles\(files\) \{[\s\S]*?\n\t\},/,'');
function signal(event){return "document.getElementById('editor-container').dispatchEvent(new Event('"+event+"'));\n\t\t\t"}
edit(/(?=popTimeout\(null, E\('p', _\('File "%s" uploaded successfully\.'\)\.format\(fileName\))/g,signal('nf-saved'),2);
edit(/(?=pop\(null, E\('p', _\('Failed to (?:apply permissions to file|save file))/g,signal('nf-save-error'),2);
const note='/* Modified for luci-app-filemanager-nas 2.0.3: independent view, Chinese UI and NAS actions. */\n';
const localize=s=>s.replace(/\b_\(/g,'nasZh(');
js=localize(js);
const dictionary='const translations='+JSON.stringify(zh)+';\nfunction nasZh(s){return translations[s] || _(s)}\n';
edit('const callFileList =',note+dictionary+'const callFileList =');
js+='\n'+require('./build.cjs');
new Function(js);
if(js.includes('confirm(')||js.includes('view.system.filemanager.'))throw Error('Old interface still referenced');
put(dst+'fmnas.js',js);
for(const f of ['HexEditor.js','md.js','md_help.js']){
  let body=read(src+'filemanager/'+f);
  if(body.match(/\b_\(/))body=note+dictionary+localize(body);
  new Function(body);
  put(dst+'fmnas/'+f,body);
}
const id='luci-app-filemanager-nas';
const menu=JSON.parse(read('root/usr/share/luci/menu.d/luci-app-filemanager.json'))['admin/system/filemanager'];
menu.title='NAS 文件管理器';menu.order=81;menu.action.path='system/fmnas';menu.depends.acl=[id];
put('usr/share/luci/menu.d/'+id+'.json',JSON.stringify({'admin/system/fmnas':menu},null,2));
const acl=JSON.parse(read('root/usr/share/rpcd/acl.d/luci-app-filemanager.json'))['luci-app-filemanager'];
acl.description='Grant access to NAS File Manager';
put('usr/share/rpcd/acl.d/'+id+'.json',JSON.stringify({[id]:acl},null,2));
for(const f of ['NOTICE','LICENSE','LICENSE.hexedit-js','README.md'])put('usr/share/doc/'+id+'/'+f,read(f));
const woff=fs.readFileSync(font);
if(crypto.createHash('sha256').update(woff).digest('hex')!=='d704c1a932c0bd7e8a071d276cd81c0ed0c9fecfa26ac234f4bed0559fe1cb2d')throw Error('MiSans 4.009 Regular.woff2 required');
put(dst+'fmnas/MiSans.woff2',woff);
put('usr/share/doc/'+id+'/MiSans-license.pdf',fs.readFileSync(license));
console.log('Built',id,'translations:',Object.keys(zh).length);
