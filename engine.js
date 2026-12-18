// Only return metadata. Never put the matched strings into reports.
const rules = [
  ['Private key header','High',60,/-----BEGIN (?:RSA |EC |OPENSSH |ENCRYPTED )?PRIVATE KEY-----/gi],
  ['Possible secret','High',45,/\b(?:api[_-]?key|password|access[_-]?token|secret|token)["']?\s*[:=]\s*["']?[^\s"',;]{6,}/gi],
  ['Indian mobile number','Medium',15,/(?<!\d)(?:\+91[ -]?)?[6-9]\d{9}(?!\d)/g],
  ['Email address','Low',10,/[\w.+-]{1,64}@[\w.-]+\.[a-z]{2,}/gi]
];
function inspect(text){
  const hits=[];
  text.split(/\r\n?|\n/).forEach((line,i)=>{
    for(const [type,severity,weight,pattern] of rules){
      for(const _ of line.matchAll(pattern)) hits.push({line:i+1,type,severity,weight});
    }
  });
  const score=Math.min(100,hits.reduce((sum,x)=>sum+x.weight,0));
  return {hits,score,level:score>=45?'High':score>=15?'Medium':score?'Low':'No matches'};
}
function identify(text,registry){
  const ids=[...text.matchAll(/\[Copy ref: ([0-9a-f]{32})\]/g)];
  if(ids.length!==1) return 'Expected exactly one intact copy reference.';
  const alias=registry.get(ids[0][1]);
  return alias ? 'Copy issued to '+alias+'. This does not prove who shared it.' : 'Unknown reference. Check the register.';
}
if(typeof module!=='undefined') module.exports={inspect,identify};
