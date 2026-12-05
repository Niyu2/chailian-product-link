import {parseShare} from './parser.mjs';
const el=id=>document.getElementById(id);
const input=el('input'), out=el('results'), live=el('live'), total=el('total');
const newEl=(tag,text,cls)=>{const n=document.createElement(tag);if(text)n.textContent=text;if(cls)n.className=cls;return n;};
function showEmpty(text,detail){
 const box=newEl('div','','empty'), icon=newEl('span','◎');
 icon.setAttribute('aria-hidden','true');box.append(icon,newEl('p',text),newEl('small',detail));out.replaceChildren(box);total.hidden=true;
}
function copyButton(label,value){
 const b=newEl('button',label,'small');b.type='button';
 b.addEventListener('click',async()=>{try{await navigator.clipboard.writeText(value);live.textContent='已复制：'+label.replace('复制','');b.textContent='已复制';setTimeout(()=>b.textContent=label,1150);}
 catch{const selection=window.getSelection(), code=b.closest('.result').querySelector('code');if(selection&&code){const r=document.createRange();r.selectNodeContents(code);selection.removeAllRanges();selection.addRange(r);}live.textContent='自动复制不可用，请手动选择并复制。';b.textContent='请手动复制';}});return b;
}
function render(){
 const data=parseShare(input.value);out.replaceChildren();live.textContent='';
 if(!data.length){showEmpty(input.value.trim()?'没有识别到商品链接':'还没有解析结果','请粘贴淘宝或天猫商品页链接，或可识别的淘宝短链。');live.textContent='没有识别到商品链接';return;}
 total.hidden=false;total.textContent=data.length+' 条';live.textContent='发现 '+data.length+' 条链接';
 for(const item of data){
  const card=newEl('article','','result'),row=newEl('div','','row');card.append(newEl('h3',item.platform));
  if(item.kind==='item'){card.append(newEl('p','商品 ID：'+item.id),newEl('code',item.url));row.append(copyButton('复制 ID',item.id),copyButton('复制链接',item.url));}
  else if(item.kind==='short'){card.append(newEl('p','请先打开短链，再复制跳转后的商品页链接。'),newEl('code',item.url));}
  else {card.append(newEl('p','这个商品页没有唯一、有效的 ID。请重新复制原始商品页链接。'));}
  if(item.url){const a=newEl('a',item.kind==='item'?'打开商品页':'打开淘宝短链');a.href=item.url;a.target='_blank';a.rel='noopener noreferrer';row.append(a);}
  if(row.childElementCount)card.append(row);out.append(card);
 }
}
const update=()=>el('count').textContent=input.value.length+' / 16000';
input.addEventListener('input',update);
el('form').addEventListener('submit',e=>{e.preventDefault();render();});
el('sample').addEventListener('click',()=>{input.value='给你分享两个商品链接（示例 ID）：\nhttps://item.taobao.com/item.htm?id=123456789012&spm=demo\nhttps://detail.tmall.com/item.htm?id=987654321098&skuId=123\n也可以识别短链：https://e.tb.cn/h.Example';update();render();});
el('reset').addEventListener('click',()=>{input.value='';update();showEmpty('还没有解析结果','粘贴一条链接，或使用内置示例。');live.textContent='已清空';input.focus();});
