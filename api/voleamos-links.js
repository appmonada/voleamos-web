// Public branded gateway. Admin and persistent data remain on the protected Links service.
export const config = { runtime: 'edge' };
const BACKEND = 'https://voleamos-links.sagerose1028.chatgpt.site';
const ALLOWED = new Set(['apk','web','whatsapp','courts','tournaments','sponsors','instagram','tiktok','facebook','youtube']);
const headers = (type) => ({'content-type': type, 'cache-control':'no-store','x-content-type-options':'nosniff'});
const SITE = 'https://voleamos-web.vercel.app';
const fail = (status=503) => new Response('Voleamos Links no está disponible. Inténtalo más tarde.', {status,headers:headers('text/plain; charset=utf-8')});
export default async function handler(request){
  if(request.method !== 'GET' && request.method !== 'HEAD') return fail(405);
  const u = new URL(request.url), mode = u.searchParams.get('mode');
  const key = u.searchParams.get('key');
  const path = mode === 'page' ? '/' : mode === 'config' ? '/api/links' : mode === 'logo' ? '/assets/logo.svg' : mode === 'go' && ALLOWED.has(key) ? '/go/'+key : null;
  if(!path) return fail(404);
  try {
    const upstream = await fetch(BACKEND+path,{redirect:'manual',headers:{accept:mode==='page'?'text/html':mode==='config'?'application/json':'*/*'}});
    if(mode==='go'){
      if(upstream.status>=300 && upstream.status<400){
        const dest = new URL(upstream.headers.get('location'));
        if(dest.protocol!=='https:' || dest.origin===BACKEND || dest.username || dest.password) return fail(502);
        return new Response(null,{status:302,headers:{location:dest.href,'cache-control':'no-store'}});
      }
      return fail(upstream.status===404?404:502);
    }
    if(!upstream.ok) return fail(502);
    if(mode==='page'){
      let page=await upstream.text();
      if(!page.includes('Rompe') || !page.includes('/api/links')) return fail(502);
      page=page.replace('src="assets/logo.svg"','src="/links/logo.svg"')
        .replace("fetch('/api/links')","fetch('/links/config')")
        .replace("el.href='/go/'+key","el.href='/links/go/'+key")
        .replace(/\s*·\s*<a href="\/admin">Administración<\/a>/,'')
        .replace('</head>','<link rel="canonical" href="'+SITE+'/links"></head>');
      return new Response(page,{headers:headers('text/html; charset=utf-8')});
    }
    if(mode==='config'){
      const links=await upstream.json();
      const result={};
      for(const k of ALLOWED){if(typeof links[k]==='string')result[k]=links[k]}
      return Response.json(result,{headers:{'cache-control':'no-store'}});
    }
    return new Response(await upstream.arrayBuffer(),{headers:headers('image/svg+xml')});
  }catch{return fail();}
}
