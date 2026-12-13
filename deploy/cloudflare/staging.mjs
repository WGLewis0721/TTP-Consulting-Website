// STAGING ONLY: deliberately no import of the live provider or credentials.
const noindex = 'noindex, nofollow';
function json(status, body) {return new Response(JSON.stringify(body), {status, headers:{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','X-Robots-Tag':noindex}});}
export default {async fetch(request,env) {
  const url=new URL(request.url), path=url.pathname;
  if(path.startsWith('/api/booking/')) {
    if(path==='/api/booking/config'&&request.method==='GET') return json(200,{mode:'demo'});
    if((path==='/api/booking/slots'&&request.method==='GET')||(path==='/api/booking/reserve'&&request.method==='POST')) return json(409,{error:'Live scheduling is disabled.'});
    return json(404,{error:'Booking endpoint not found.'});
  }
  if(!['GET','HEAD'].includes(request.method)) return new Response(null,{status:405,headers:{Allow:'GET, HEAD','X-Robots-Tag':noindex}});
  if(path==='/robots.txt') return new Response('User-agent: *\nDisallow: /\n',{headers:{'Content-Type':'text/plain; charset=utf-8','X-Robots-Tag':noindex}});
  if(path==='/sitemap.xml') return new Response(null,{status:404,headers:{'X-Robots-Tag':noindex}});
  const response=await env.ASSETS.fetch(request);
  const headers=new Headers(response.headers);headers.set('X-Robots-Tag',noindex);headers.set('X-Content-Type-Options','nosniff');
  return new Response(response.body,{status:response.status,statusText:response.statusText,headers});
}};
