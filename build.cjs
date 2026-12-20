const fs=require('node:fs');
const css=fs.readFileSync('nas.css','utf8')+'\n'+['dialog','extra','help','travel','ops'].map(n=>fs.readFileSync(n+'.css','utf8')).join('\n');
const part='\n'+fs.readFileSync('nas.js','utf8')+'\n'+['dialog','extra','help','travel','ops'].map(n=>fs.readFileSync(n+'.js','utf8')).join('\n')+'\nfunction NAS_STYLE(){return '+JSON.stringify(css)+'}\n';
new Function(part);
module.exports=part.replace(/\r\n/g,'\n');
if(require.main===module){
  fs.writeFileSync(process.argv[2]||'luci-sky.js',part);
  console.log(require('node:crypto').createHash('sha256').update(part).digest('hex'));
}
