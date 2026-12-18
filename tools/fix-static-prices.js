// Run before publishing: node tools/fix-static-prices.js <folder> [<folder> ...]
// Sets the starting price, total, total note and summary in the HTML to the option the page opens on,
// so a value copied from another customer's page (e.g. $11,100) can never show.
const fs=require('fs');
const fmt=n=>'$'+n.toLocaleString('en-AU');
let changed=[];
for (const dir of process.argv.slice(2)) {
  const f=dir+'/index.html'; let s=fs.readFileSync(f,'utf8');
  const m=s.match(/const OPTS=(\{[\s\S]*?\n\});/); if(!m) continue;
  const OPTS=eval('('+m[1]+')');
  const cur=+(s.match(/let cur=(\d+)/)||[])[1]; const o=OPTS[cur]; if(!o) continue;
  const before=s;
  s=s.replace(/(<div class="big" id="tot">)[^<]*(<\/div>)/, (_,a,b)=>a+`${fmt(o.price)}`+b);
  s=s.replace(/(<div class="note" id="totNote"[^>]*>)[^<]*(<\/div>)/, (_,a,b)=>a+`Option ${cur}, including GST, after rebates`+b);
  s=s.replace(/(<b id="sBat">)[^<]*(<\/b>)/, (_,a,b)=>a+`${fmt(o.price)}`+b);
  s=s.replace(/(<b id="sTot"[^>]*>)[^<]*(<\/b>)/, (_,a,b)=>a+`${fmt(o.price)}`+b);
  s=s.replace(/(<div class="price" id="oPrice">)\$[\d,]+/, (_,a)=>a+fmt(o.price));
  if(s!==before){fs.writeFileSync(f,s); changed.push(dir+' → '+fmt(o.price)+' (option '+cur+')');}
}
console.log(changed.join('\n')||'no changes');
