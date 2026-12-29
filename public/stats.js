// Counts visits, starts and finishes. Nothing here can hold the game up: an event is handed to the browser and forgotten, and if it can't be sent nothing happens.
// No names, no cookies, no visitor number: only what happened, on which run, whether Decio was beaten and the time.

// Where the events go. Empty: to the address the game itself is on, which is right when the Cloudflare Worker serves it.
// On GitHub Pages, put the Worker's address here, e.g. 'https://low-sun.YOURNAME.workers.dev'
export const COLLECTOR='';

const Q=new URLSearchParams(location.search.slice(1)+'&'+location.hash.slice(1));
const keep=(store,k)=>{try{return store().getItem(k)}catch(e){return null}},put=(store,k,v)=>{try{store().setItem(k,v)}catch(e){}};
const local=()=>localStorage,tab=()=>sessionStorage;
// not counted: a page steered by a test, the speed and picture tests, and a browser that was told not to count itself on the stats page
const quiet=()=>!!(window.HANDS||Q.get('step')||Q.has('slow')||keep(local,'low-sun-nolog')==='1');

export const track=(kind,data={})=>{try{if(quiet())return;
  const url=COLLECTOR.replace(/\/$/,'')+'/api/event',body=JSON.stringify({kind,...data});
  if(!navigator.sendBeacon?.(url,body))fetch(url,{method:'POST',body,keepalive:true,mode:'no-cors'}).catch(()=>{})}catch(e){}};

// one visit for each tab. choosing another course loads the page again, and that is not another visit
if(!quiet()&&!keep(tab,'low-sun-visit')){put(tab,'low-sun-visit','1');track('visit')}
