import original from '../src/index.js';
import theme from './theme.js';

// Streaming transform of the HTML pages: theme, and the security policy of the page.
// APIs, assets and cookies remain owned by the deployed application.

// What a page of WarLike Online may load: its own files, pictures and videos the member picks (blob:),
// and nothing from another site. 'unsafe-inline' is for styles only: the theme below is written into the page.
export const CONTENT_SECURITY_POLICY = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob:; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'";

export default {
 async fetch(request,env,ctx){
  const response=await original.fetch(request,env,ctx);
  if(request.method==='HEAD'||response.status!==200||!response.headers.get('content-type')?.toLowerCase().includes('text/html'))return response;
  const headers=new Headers(response.headers);headers.delete('content-length');headers.delete('etag');headers.set('cache-control','no-store');
  // A policy already set by the application wins; otherwise the page gets this one.
  if(!headers.has('content-security-policy'))headers.set('content-security-policy',CONTENT_SECURITY_POLICY);
  if(!headers.has('x-content-type-options'))headers.set('x-content-type-options','nosniff');
  return new HTMLRewriter()
   .on('html',{element(e){e.setAttribute('data-warlike-app',theme.app)}})
   .on('meta[name="theme-color"]',{element(e){e.setAttribute('content','#17211B')}})
   .on('link[rel="stylesheet"]',{element(e){if(/warlike-(?:foundation|shell)\.css/.test(e.getAttribute('href')||''))e.remove()}})
   .on('.brand',{element(e){e.setInnerContent('<span class="mark" aria-hidden="true">◉</span><span class="brand-name">WARLIKE<span class="brand-product">ONLINE</span></span>',{html:true})}})
   .on('head',{element(e){e.append('<style data-warlike-theme-version="1.1.5">'+theme.css+'</style>',{html:true})}})
   .transform(new Response(response.body,{status:response.status,statusText:response.statusText,headers}));
 }
};
