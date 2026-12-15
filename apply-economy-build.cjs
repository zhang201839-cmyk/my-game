// Standalone HTML is checked in. Validate scripts without regenerating art/WASM.
const fs=require('node:fs'),vm=require('node:vm');const h=fs.readFileSync('public/index.html','utf8');for(const m of h.matchAll(/<script(?:\s[^>]*)?>([\s\S]*?)<\/script>/g))new vm.Script(m[1]);console.log('Game scripts parsed');
