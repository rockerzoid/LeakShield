const $ = id => document.getElementById(id);
const tabs = document.querySelectorAll('nav button');
tabs.forEach((button,index)=>button.onclick=()=>{
  tabs.forEach(b=>b.classList.toggle('active',b===button));
  document.querySelectorAll('section').forEach((s,i)=>s.hidden=i!==index);
});
function row(parent,...values){
  const div=document.createElement('div');
  div.className='row entry';
  values.forEach(value=>{
    const item=document.createElement('div');
    item.textContent=value;
    if(['High','Medium','Low'].includes(value)) item.className=value;
    div.append(item);
  });
  $(parent).append(div);
}
function download(name,text){
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([text],{type:'application/octet-stream'}));
  a.download=name;
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),2000);
}
function show(result){
  const hits=result?.hits || [];
  $('list').replaceChildren();
  $('bars').replaceChildren();
  $('report').disabled=!result;
  $('report').onclick=null;
  $('score').textContent=result?.score ?? '—';
  $('ring').style.setProperty('--arc',(result?.score||0)+'%');
  $('level').textContent=result?.level || 'Ready';
  $('count').textContent=result ? hits.length+' matches • score / 100':'No scan yet';
  for(const [type] of rules) row('bars',type,hits.filter(h=>h.type===type).length);
  $('alert').textContent='Values stay hidden in findings and exports.';
  if(!result) return;
  $('alert').textContent=hits.length ? 'Review before sharing. Showing '+Math.min(100,hits.length)+' of '+hits.length+' matches.' : 'No supported patterns found. Review the document manually.';
  hits.slice(0,100).forEach(h=>row('list',h.type,'Line '+h.line,h.severity));
  $('report').onclick=()=>download('review.csv',['Line,Category,Severity,Points',...hits.map(h=>[h.line,h.type,h.severity,h.weight].join(','))].join('\r\n'));
}
show();
$('source').oninput=()=>show();
$('clear').onclick=()=>{$('source').value='';show()};
$('scan').onclick=()=>{
  const text=$('source').value;
  if(!text.trim()){show();$('alert').textContent='Add some text first.';return}
  const result=inspect(text);
  show(result);
  if(!$('records').children.length) $('records').replaceChildren();
  row('records',new Date().toLocaleString(),result.hits.length+' matches',result.score+'/100',result.level);
};
$('demo').onclick=()=>{
  $('source').value=`Quarterly briefing • training example
Owner: analyst@example.invalid
Backup: team@example.invalid
api_key = DEMO_ONLY_0000
Mobile: 9876500000`;
  $('scan').click();
};
function readFile(input,accept,error){
  input.onchange=async()=>{
    const file=input.files[0];
    if(!file) return;
    input.value='';
    try{
      if(file.size>200000) throw Error();
      const text=new TextDecoder('utf-8',{fatal:true}).decode(await file.arrayBuffer());
      if(text.includes('\0')) throw Error();
      accept(text);
    }catch{error()}
  };
}
readFile(document.querySelector('input[type=file]'),text=>{
  $('source').value=text;
  $('scan').click();
},()=>{$('clear').click();$('alert').textContent='Select a UTF-8 text file up to 200,000 bytes.'});
const registry=new Map();
const validAlias=s=>typeof s==='string' && /^[a-zA-Z0-9 _.-]{1,48}$/.test(s) && s.trim();
$('issue').onclick=()=>{
  const alias=$('recipient').value.trim(),text=$('original').value;
  if(!validAlias(alias)||!text.trim()||text.includes('[Copy ref:')){
    $('issued').textContent='Use unmarked text and a short alias with letters, numbers, spaces, dots, underscores or hyphens.';
    return;
  }
  const id=Array.from(crypto.getRandomValues(new Uint8Array(16)),x=>x.toString(16).padStart(2,'0')).join('');
  registry.set(id,alias);
  download('copy-'+id+'.txt',text+'\n\n[Copy ref: '+id+']\n');
  $('issued').textContent='Issued to '+alias+'. Save the updated register before closing.';
};
$('save').onclick=()=>{
  if(!registry.size){$('issued').textContent='Issue a copy first.';return}
  download('private-register.json',JSON.stringify(Object.fromEntries(registry),null,2));
};
$('found').oninput=()=>$('match').textContent='';
$('trace').onclick=()=>$('match').textContent=identify($('found').value,registry);
readFile($('reg'),text=>{
  const entries=Object.entries(JSON.parse(text));
  if(!entries.length || entries.some(([k,v])=>!/^[0-9a-f]{32}$/.test(k)||!validAlias(v)||(registry.has(k)&&registry.get(k)!==v))) throw Error();
  entries.forEach(([k,v])=>registry.set(k,v));
  $('match').textContent=entries.length+' references loaded. Click Check copy.';
},()=>$('match').textContent='Invalid, conflicting or oversized register. Existing entries kept.');
