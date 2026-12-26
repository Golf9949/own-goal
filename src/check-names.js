// Fails the build if a class or object defines the same method twice: the later one silently wins.
const fs=require('fs');let bad=0;
for(const f of['sim.js','music.js','game.js','world.js']){const src=fs.readFileSync(__dirname+'/'+f,'utf8');
  for(const m of src.matchAll(/(?:class \w+|const SFX=)\s*\{([\s\S]*?)\n\};?\n/g)){const seen={};for(const x of m[1].matchAll(/^  (?:(get|set) )?([A-Za-z_]\w*)\([^\n]*?\)\{/gm)){if(['if','for','while','switch'].includes(x[2]))continue;const k=(x[1]||'')+' '+x[2];if(seen[k]){console.error(`${f}: ${x[2]}() defined twice`);bad=1}seen[k]=1}}}
process.exit(bad);
