const target=56
const statusLine=document.querySelector('#progress')
const launch=document.querySelector('#open')
const retry=document.querySelector('#retry')
launch.onclick=()=>location.replace('./')
retry.onclick=()=>location.reload()
async function recover(){
 const sw=navigator.serviceWorker
 if(!sw)throw Error('Offline installation is unavailable in this browser. Try Safari on iPhone or Chrome on Android.')
 const installed=async()=>{
  if(!sw.controller)return 0
  const response=await fetch('./180.png?version-check',{cache:'no-store'})
  return response.ok&&response.headers.get('X-Form-Offline')==='embedded'?Number(response.headers.get('X-Form-Version')):0
 }
 const current=await installed().catch(()=>0)
 if(current>=target)return current
 statusLine.textContent='Installing Form v'+target+'…'
 const path='./sw.js?form='+target
 let registration
 try{
  registration=await sw.register(path,{scope:'./',updateViaCache:'none'})
 }catch(error){
  const res=await fetch(path,{cache:'no-store'})
  if([401,403].includes(res.status)||res.redirected||res.headers.get('content-type')?.includes('text/html'))throw Error('Sign in with the invited account in this browser, then reopen this link.')
  if(!res.ok)throw Error('The update server returned HTTP '+res.status+'.')
  throw Error('The browser could not install the offline files ('+error.name+').')
 }
 const worker=registration.installing||registration.waiting
 for(let i=0;i<60;i++){
  const version=await installed().catch(()=>0)
  if(version>=target)return version
  if(worker?.state==='redundant')throw Error('The browser stopped the installation.')
  await new Promise(resolve=>setTimeout(resolve,250))
 }
 throw Error('The previous offline copy is still active. Close Form and reopen this link.')
}
retry.disabled=true
let timer
Promise.race([recover(),new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('The update timed out.')),25000)})]).then(version=>{
 statusLine.textContent='Form v'+version+' verified offline here.'
 document.querySelector('#verified').hidden=false
 launch.textContent='Open Form v'+version
 document.querySelector('#live').hidden=true
}).catch(error=>{
 statusLine.textContent='Offline update incomplete. '+error.message+' Your saved workouts are unchanged.'
}).finally(()=>{clearTimeout(timer);retry.disabled=false})
