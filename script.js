const root=document.documentElement;const theme=document.querySelector('#theme');
function applyTheme(mode){root.dataset.theme=mode;theme.textContent=mode==='dark'?'☼':'☾';theme.setAttribute('aria-label',mode==='dark'?'Switch to light mode':'Switch to dark mode')}
try{applyTheme(localStorage.getItem('portfolio-theme')==='light'?'light':'dark')}catch(e){applyTheme('dark')}
theme.addEventListener('click',()=>{const mode=root.dataset.theme==='dark'?'light':'dark';applyTheme(mode);try{localStorage.setItem('portfolio-theme',mode)}catch(e){}});
const menu=document.querySelector('.menu');const nav=document.querySelector('#navlinks');menu.addEventListener('click',()=>{const open=nav.classList.toggle('open');menu.setAttribute('aria-expanded',String(open))});nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');menu.setAttribute('aria-expanded','false')}));
document.querySelectorAll('.filter').forEach(b=>b.addEventListener('click',()=>{document.querySelectorAll('.filter').forEach(x=>{x.classList.toggle('active',x===b);x.setAttribute('aria-pressed',String(x===b))});document.querySelectorAll('.project').forEach(p=>{p.hidden=b.dataset.filter!=='all'&&!p.dataset.cat.split(' ').includes(b.dataset.filter)})}));
const email='utkarshbhadauria03@gmail.com';
const endpoint='https://formspree.io/f/mvkrlwor';
const enquiry=document.querySelector('#enquiry');
enquiry.action=endpoint;
enquiry.method='POST';
const sendButton=enquiry.querySelector('button[type="submit"]');
sendButton.textContent='Send enquiry';
const formstatus=document.querySelector('#formstatus');
formstatus.classList.add('form-status');
formstatus.setAttribute('role','status');
formstatus.hidden=true;
for(const p of enquiry.querySelectorAll('p')){
  if(p!==formstatus&&/Opens your email app|Your message and contact details|Your enquiry is sent/.test(p.textContent)){
    p.textContent='Your enquiry is sent directly through Formspree.';
  }
}
let nativeButton=enquiry.querySelector('#native-submit');
if(!nativeButton){
  nativeButton=document.createElement('button');
  nativeButton.id='native-submit';nativeButton.className='btn secondary native-submit';
  nativeButton.type='submit';nativeButton.textContent='Open secure submission';
  nativeButton.setAttribute('formaction',endpoint);
  nativeButton.setAttribute('formmethod','post');
  nativeButton.setAttribute('formtarget','_blank');
  enquiry.append(nativeButton);
}
nativeButton.hidden=true;
let sending=false;
function showEnquiryStatus(message,kind){
  formstatus.hidden=false;formstatus.dataset.state=kind;formstatus.textContent=message;
  nativeButton.hidden=kind!=='error';
}
enquiry.addEventListener('submit',async e=>{
  if(sending){e.preventDefault();return;}
  if(!enquiry.reportValidity()){e.preventDefault();return;}
  const data=new FormData(enquiry);
  const name=String(data.get('name')||'').trim();
  const message=String(data.get('message')||'').trim();
  if(!name||!message||String(data.get('_gotcha')||'').trim()){
    e.preventDefault();showEnquiryStatus('Please enter a valid name and message.','error');return;
  }
  if(e.submitter===nativeButton){
    // Native browser submission allows Formspree to display its own verification page.
    showEnquiryStatus('Check the Formspree tab for confirmation.','pending');
    return;
  }
  e.preventDefault();
  data.set('name',name);
  data.set('message',message);
  data.set('subject','Portfolio enquiry: '+String(data.get('type')||'Other'));
  sending=true;
  sendButton.disabled=true;
  enquiry.setAttribute('aria-busy','true');
  sendButton.textContent='Sending…';
  showEnquiryStatus('Sending your enquiry. Please wait.','pending');
  const controller=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),15000);
  try{
    const response=await fetch(endpoint,{method:'POST',headers:{Accept:'application/json'},body:data,signal:controller.signal});
    const result=await response.json().catch(()=>null);
    // Formspree documents HTTP OK as success. Reject HTML, explicit errors, or redirects requiring verification.
    if(response.ok&&result&&typeof result==='object'&&result.ok!==false&&!result.error&&!(Array.isArray(result.errors)&&result.errors.length)){
      enquiry.reset();
      showEnquiryStatus('Thank you! Your enquiry was submitted successfully.','success');
    }else if(response.status===429){
      showEnquiryStatus('Formspree is limiting submissions (429). Please wait before trying again.','error');
    }else{
      let detail='';
      if(result&&Array.isArray(result.errors))detail=result.errors.map(item=>item?.message).filter(Boolean).join(' ');
      if(!detail&&typeof result?.error==='string')detail=result.error;
      showEnquiryStatus(detail||'Formspree did not confirm the submission (HTTP '+response.status+'). If no enquiry arrived, use Open secure submission to complete it directly.','error');
    }
  }catch(error){
    showEnquiryStatus('Could not confirm submission. Check whether the message arrived first. If not, use Open secure submission or the direct email link.','error');
  }finally{
    clearTimeout(timeout);
    sending=false;
    enquiry.removeAttribute('aria-busy');
    sendButton.disabled=false;
    sendButton.textContent='Send enquiry';
  }
});
document.querySelector('#copyEmail').addEventListener('click',async()=>{try{await navigator.clipboard.writeText(email);document.querySelector('#copyStatus').textContent='Email copied.'}catch{document.querySelector('#copyStatus').textContent='Please select and copy the email address above.'}});document.querySelector('#year').textContent=new Date().getFullYear();
