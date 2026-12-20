const fs=require('node:fs');
const part=require('./build.cjs');
const read=f=>fs.readFileSync(f,'utf8').replace(/\r\n/g,'\n');
const result=read('installer.in').replace('@@SED@@',()=>read('view.sed').trimEnd()).replace('@@JS@@',()=>part.slice(0,-1));
if(!part.endsWith('\n')||result.includes('\r')||result.includes('@@JS@@'))throw Error('Invalid payload');
fs.writeFileSync('install.sh',result);
console.log(require('node:crypto').createHash('sha256').update(result).digest('hex'),' install.sh');
