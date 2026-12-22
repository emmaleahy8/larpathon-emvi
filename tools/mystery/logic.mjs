import {readFileSync} from 'node:fs'
const read=name=>JSON.parse(readFileSync(new URL(name+'.json',import.meta.url),'utf8'))
export const rules=read('archetypes'),incidents=read('incidents')

export const ids=[0,1,2,3]
export function perm(a){return a.length?a.flatMap(x=>perm(a.filter(y=>y!==x)).map(p=>[x,...p])):[[]]}
const perms=perm(ids)
export function rng(seed){
 let s=1779033703
 for(const c of String(seed))s=Math.imul(s^c.charCodeAt(0),3432918353)
 return a=>a.map(v=>{s=(Math.imul(1664525,s)+1013904223)>>>0;return [s,v]}).sort((x,y)=>x[0]-y[0]).map(x=>x[1])
}
// Every solver projects possibilities from observations. It never receives a hidden answer.
function actors(op,f,g){
 switch(op){
 case 'intersection':return ids.filter(x=>(!f||f.eligible.includes(x))&&(!g||g.eligible.includes(x)))
 case 'window':return ids.filter(x=>!g||g.available[x].some(t=>!f||t===f.window))
 case 'traceJoin':return ids.filter(x=>!f||!g||g.signatures[x]===f.signature)
 case 'precedence':{
 const [first,second]=[f,g].filter(Boolean)
 return [...new Set(perms.filter(p=>[first,second].filter(Boolean).every(e=>p.slice(0,3).includes(e.before)&&p.slice(0,3).includes(e.after)&&p.indexOf(e.before)<p.indexOf(e.after))).map(p=>p[2]))]
 }
 case 'orderedPair':return ids.filter(x=>(!f||f.pair.includes(x))&&(!g||x!==g.later))
 case 'identity':return ids.filter(x=>!g||g.handlers.some(([tag,y])=>x===y&&(!f||tag===f.original)))
 default:throw Error('Unknown relation')
 }
}
export function solve(p,known=Object.keys(p.facts)){
 const get=x=>known.includes(x)?p.facts[x]:undefined
 const filter=prefix=>ids.filter(x=>[0,1].every(j=>!get(prefix+j)||get(prefix+j).includes(x)))
 return actors(rules[p.kind].operator,get('u0'),get('u1')).flatMap(w=>filter('a').flatMap(a=>filter('m').map(m=>[w,a,m])))
}
export function plan(kind,seed){
 const r=rules[kind],mix=rng(seed)
 if(!r)throw Error('Unknown pattern')
 const [w,x,y,z]=mix(ids),[j,k,l,h]=mix(ids), sig=mix(ids)
 const [u0,u1]=({
 intersection:[{eligible:mix([w,x,...(j%2?[z]:[])])},{eligible:mix([w,y])}],
 window:[{window:j},{available:ids.map(i=>i===w?mix([j,k]):mix([k,l,h]).slice(0,1+i%3))}],
 traceJoin:[{signature:sig[w]},{signatures:sig}],
 precedence:[{before:x,after:y},{before:y,after:w}],
 orderedPair:[{pair:mix([w,x])},{later:x}],
 identity:[{original:j},{handlers:mix([[j,w],[k,x]])}]
 })[r.operator]
 const pair=()=>{const [a,b,c,d]=mix(ids);return [mix([a,b,...(d%2?[d]:[])]),mix([a,c])]}
 const [a0,a1]=pair(),[m0,m1]=pair()
 const p={kind,seed,facts:{u0,u1,a0,a1,m0,m1}}
 if(solve(p).length!==1)throw Error('Ambiguous graph')
 return p
}
