const hosts = new Map([
 ['item.taobao.com', ['淘宝', '/item.htm']],
 ['detail.tmall.com', ['天猫', '/item.htm']],
 ['detail.tmall.hk', ['天猫国际', '/hk/item.htm']],
 ['h5.m.taobao.com', ['淘宝', '/awp/core/detail.htm']]
]);
const shortHosts = new Set(['e.tb.cn','m.tb.cn']);
const idValid = id => /^[1-9]\d{4,23}$/.test(id);
export function parseShare(input) {
 const raw=String(input??'').slice(0,16000).replace(/&amp;/gi,'&');
 const urls=raw.match(/(?:https?:\/\/|(?<![\w@./-])(?:item\.taobao\.com|detail\.tmall\.com|detail\.tmall\.hk|h5\.m\.taobao\.com|[em]\.tb\.cn)(?=\/|[?#]|$))[^\s<>"'“”‘’，。；、！？）】《》「」]*/giu)??[];
 const results=[]; const seen=new Set();
 for (let token of urls.slice(0,100)) {
  token=token.replace(/[.,;!?)}\]]+$/u,'');
  let u; try {u=new URL(/^https?:\/\//i.test(token)?token:'https://'+token);} catch {continue;}
  if (u.username || u.password || u.port) continue;
  const h=u.hostname.toLowerCase();
  if (shortHosts.has(h) && u.pathname!=='/') {
   const url='https://'+h+u.pathname+u.search;
   if(!seen.has(url)){seen.add(url);results.push({kind:'short', platform:'淘宝短链', url});}
  } else if (hosts.has(h) && u.pathname.toLowerCase()===hosts.get(h)[1]) {
   const ids=u.searchParams.getAll('id');
   if(ids.length===1&&idValid(ids[0])) {
    const id=ids[0], platform=hosts.get(h)[0];
    const base=h==='h5.m.taobao.com'?'https://item.taobao.com/item.htm':'https://'+h+hosts.get(h)[1];
    const url=base+'?id='+id, key=platform+':'+id;
    if(!seen.has(key)){seen.add(key);results.push({kind:'item',platform,id,url});}
   } else {
    const key=h+u.pathname+'?'+u.searchParams.toString();
    if(!seen.has(key)){seen.add(key);results.push({kind:'invalid',platform:hosts.get(h)[0]});}
   }
  }
 }
 return results;
}
