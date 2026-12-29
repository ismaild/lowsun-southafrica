// Serves the game, takes its events and answers the stats page. One table in a D1 database, made by itself the first time.
const RUNS=['chapmans','franschhoek','mafika','signalhill'],KINDS=['visit','start','finish'];
const TABLE=`CREATE TABLE IF NOT EXISTS events(id INTEGER PRIMARY KEY,at INTEGER NOT NULL,kind TEXT NOT NULL,run TEXT,win INTEGER,secs REAL)`;
const INDEX=`CREATE INDEX IF NOT EXISTS events_at ON events(at)`;
let ready;const table=db=>ready??=db.batch([db.prepare(TABLE),db.prepare(INDEX)]).catch(e=>{ready=undefined;throw e});
const json=(o,status=200)=>Response.json(o,{status,headers:{'cache-control':'no-store'}});

// events are taken from the game's own address and from the ones in ALLOWED_ORIGINS
const allowed=(req,env)=>{const o=req.headers.get('origin');return!!o&&(o===new URL(req.url).origin||(env.ALLOWED_ORIGINS||'').split(',').map(s=>s.trim().replace(/\/$/,'')).includes(o))};
const event=async(req,env)=>{
  if(req.method!=='POST')return json({error:'POST only'},405);
  if(!allowed(req,env))return json({error:'origin not allowed'},403);
  const text=await req.text();if(text.length>300)return json({error:'too long'},413);
  let e;try{e=JSON.parse(text)}catch{return json({error:'not JSON'},400)}
  if(!e||!KINDS.includes(e.kind))return json({error:'unknown event'},400);
  let run=null,win=null,secs=null;
  if(e.kind!=='visit'){if(!RUNS.includes(e.run))return json({error:'unknown run'},400);run=e.run}
  if(e.kind==='finish'){if(typeof e.win!=='boolean'||typeof e.time!=='number'||!(e.time>=20&&e.time<=3600))return json({error:'bad result'},400);win=e.win?1:0;secs=e.time}
  await table(env.DB);
  await env.DB.prepare('INSERT INTO events(at,kind,run,win,secs) VALUES(?,?,?,?,?)').bind(Date.now(),e.kind,run,win,secs).run();
  return new Response(null,{status:204})};

// the numbers are only for whoever has the password (the secret STATS_KEY). without one set, nobody gets them
const digest=s=>crypto.subtle.digest('SHA-256',new TextEncoder().encode(s));
const known=async(req,env)=>{if(!env.STATS_KEY)return false;const[a,b]=await Promise.all([digest(req.headers.get('authorization')||''),digest('Bearer '+env.STATS_KEY)]);return crypto.subtle.timingSafeEqual(a,b)};
const stats=async(req,env)=>{
  if(!await known(req,env))return json({error:env.STATS_KEY?'wrong password':'STATS_KEY is not set'},401);
  await table(env.DB);
  const n=Number(new URL(req.url).searchParams.get('days')),days=n>0&&n<=3650?Math.floor(n):0,H=(Number(env.UTC_OFFSET_HOURS)||0)*36e5,D=864e5;
  const from=days?Math.floor((Date.now()+H)/D)*D-H-(days-1)*D:0;   // whole days, today included
  const[a,b]=await env.DB.batch([
    env.DB.prepare(`SELECT kind,run,count(*) n,sum(win) wins,min(secs) best,avg(secs) mean FROM events WHERE at>=? GROUP BY kind,run`).bind(from),
    env.DB.prepare(`SELECT date((at+?)/1000,'unixepoch') day,kind,count(*) n,sum(win) wins FROM events WHERE at>=? GROUP BY day,kind ORDER BY day`).bind(H,from)]);
  const at=(k,r)=>a.results.find(x=>x.kind===k&&x.run===r)||{},runs=RUNS.map(run=>{const f=at('finish',run),n=f.n||0;return{run,starts:at('start',run).n||0,finishes:n,wins:f.wins||0,losses:n-(f.wins||0),best:f.best??null,mean:f.mean??null}});
  const sum=k=>runs.reduce((s,r)=>s+r[k],0),byDay={};for(const r of b.results){const d=byDay[r.day]??={day:r.day,visits:0,starts:0,finishes:0,wins:0};d[r.kind+(r.kind==='finish'?'es':'s')]=r.n;if(r.kind==='finish')d.wins=r.wins||0}
  return json({days,visits:at('visit',null).n||0,starts:sum('starts'),finishes:sum('finishes'),wins:sum('wins'),losses:sum('losses'),runs,byDay:Object.values(byDay)})};

export default{async fetch(req,env){const p=new URL(req.url).pathname;
  try{if(p==='/api/event')return await event(req,env);if(p==='/api/stats')return await stats(req,env)}catch(e){console.error(e);return json({error:'the database did not answer'},500)}
  return p.startsWith('/api/')?json({error:'not found'},404):env.ASSETS.fetch(req)}};
