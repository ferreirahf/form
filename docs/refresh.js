const progress=document.querySelector('#progress')
const retry=document.querySelector('#retry')
retry.onclick=()=>location.reload()
async function update(){
 const sw=navigator.serviceWorker
 if(!sw)return location.replace('./')
 retry.disabled=true
 const reg=await sw.register('./sw.js',{updateViaCache:'none'})
 await reg.update()
 const next=reg.installing||reg.waiting||reg.active
 if(!next)throw Error('No active worker')
 if(next.state!=='activated')await new Promise((resolve,reject)=>{
  const timer=setTimeout(()=>reject(Error('Update timed out')),20000)
  function check(){
   if(!['activated','redundant'].includes(next.state))return
   clearTimeout(timer)
   next.removeEventListener('statechange',check)
   if(next.state==='activated')resolve()
   else reject(Error('Installation failed'))
  }
  next.addEventListener('statechange',check)
  check()
 })
 location.replace('./')
}
update().catch(()=>{
 progress.textContent='Update unavailable. Check your connection and try again. Your saved workouts are unchanged.'
 retry.disabled=false
})
