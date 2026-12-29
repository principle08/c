const sharp=require('sharp'),meta=require('./data.json');
const C=new Map();
const L=n=>{if(!C.has(n))C.set(n,Buffer.from(meta.L[n],'base64'));return C.get(n)};
const DEF={hamgyong:'j100.202',pyongan:'j100.212',hwanghae:'j100.212',gangwon:'j100.202',gyeonggi:'j100.022',chungcheong:'j100.212',jeolla:'j25.312',gyeongsang:'j100.022',jeju:'j100.210'};
const MAX=[4,2,2];
// 토큰: j100.212 = 일본 100 / 봉기2 경제1 일본군사2,  k25.312 = 조선 25
function token(t,id){
  const m=/^([jk])(\d{1,3})(?:\.(\d)(\d)(\d))?$/i.exec((t||'').trim()),d=/^([jk])(\d+)\.(\d)(\d)(\d)$/.exec(DEF[id]),s=m||d;
  let v=Math.min(100,Math.round(+s[2]/5)*5);if(s[1].toLowerCase()=='k')v=-v;
  const lv=[0,1,2].map(i=>Math.min(MAX[i],+(s[3+i]??d[3+i])));
  return {v:v||0,lv};
}
function parse(p){
  const [sel,st]=String(p||'').replace(/\.(png|webp|jpg)$/i,'').split('/'),a=(st||'').split('_');
  return {sel:meta.ids.includes(sel)?sel:null,S:Object.fromEntries(meta.ids.map((id,i)=>[id,token(a[i],id)]))};
}
async function render(p,tall){
  const {sel,S}=parse(p),MW=638,MH=1072,l=[];
  const put=(n,x,y)=>l.push({input:L(n),left:Math.round(x),top:Math.round(y)});
  const [mx,my,wx,wy,W,H]=tall?[241,0,0,1084,1120,1872]:[0,4,652,150,1780,1080];
  put('map',mx,my);
  for(const id of meta.ids)if(S[id].v<0)put('kr_'+id,mx+meta.pos['kr_'+id][0],my+meta.pos['kr_'+id][1]);
  if(sel){const s=S[sel];
    put('hl_'+sel,mx+meta.pos['hl_'+sel][0],my+meta.pos['hl_'+sel][1]);put('name_'+sel,mx+160,my+946);put('st_'+s.v,mx+160,my+996);
    put('win',wx,wy);put('title_'+sel,wx+240,wy);put('bar_'+s.v,wx+180,wy+140);
    s.lv.forEach((k,n)=>put(`lv${n}_${k}`,wx+30+n*272,wy+456));put('clan_'+(s.v<0?'kr':sel),wx+846,wy+456);
  }
  return sharp({create:{width:W,height:H,channels:3,background:'#0b0b0b'}}).composite(l).png({palette:true,quality:92,effort:4}).toBuffer();
}
module.exports={render,parse};
