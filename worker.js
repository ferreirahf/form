// Static launch resources live in the installed worker itself. No additional
// requests, cookies or cached authentication responses are needed at install.
const version=assets['app.js'][1].match(/const runningVersion=(\d+)/)[1]
const root=new URL(self.registration.scope)
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()))
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()))
self.addEventListener('fetch',event=>{
 const request=event.request
 if(request.method!=='GET')return
 const url=new URL(request.url)
 if(url.origin!==root.origin||!url.pathname.startsWith(root.pathname))return
 const name=url.pathname.slice(root.pathname.length)||'index.html'
 if(!Object.prototype.hasOwnProperty.call(assets,name))return
 const [type,data]=assets[name]
 const binary=type==='image/png'
 const body=binary?Uint8Array.from(atob(data),c=>c.charCodeAt(0)):data
 const headers={'X-Form-Version':version,'Content-Type':binary?type:type+'; charset=utf-8','X-Form-Offline':'embedded','X-Content-Type-Options':'nosniff','Cache-Control':'no-store'}
 if(name==='index.html'){
  headers['Content-Security-Policy']="default-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; object-src 'none'; base-uri 'none'; frame-ancestors 'none'"
  headers['Referrer-Policy']='no-referrer'
 }
 event.respondWith(new Response(body,{status:200,headers}))
})
