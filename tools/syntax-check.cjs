const fs=require('fs'),vm=require('vm');
for (const f of process.argv.slice(2)) { const s=fs.readFileSync(f,'utf8'); try{ new vm.Script(s.replace('export default','x='),{filename:f}); console.log('ok',f);}catch(e){ console.log(e.stack.split('\n').slice(0,3).join('\n').slice(0,400)); } }
