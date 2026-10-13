/* Shared navigation, verified-content loading and the original EmailJS workflow. */
(() => {
  'use strict';
  window.logixKnowledge = fetch('assets/data/company.json', {credentials:'same-origin'})
    .then(r => { if (!r.ok) throw new Error('Knowledge unavailable'); return r.json(); });
  // Consumers provide their own user-facing fallback; avoid an unhandled rejection.
  window.logixKnowledge.catch(() => {});
  const menu = document.getElementById('mainNav');
  const toggle = document.getElementById('hamburger');
  function setMenu(open) {
    menu?.classList.toggle('open', open);
    toggle?.setAttribute('aria-expanded', String(open));
    toggle?.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.classList.toggle('nav-open', open);
  }
  toggle?.addEventListener('click', () => setMenu(toggle.getAttribute('aria-expanded') !== 'true'));
  menu?.querySelectorAll('a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && toggle?.getAttribute('aria-expanded') === 'true') {setMenu(false);toggle.focus();}
    if (event.key === 'Tab' && toggle?.getAttribute('aria-expanded') === 'true') {
      const items=[toggle,...menu.querySelectorAll('a')];
      const first=items[0],last=items[items.length-1];
      if (event.shiftKey && document.activeElement===first) {event.preventDefault();last.focus();}
      else if(!event.shiftKey && document.activeElement===last) {event.preventDefault();first.focus();}
    }
  });
  window.matchMedia('(min-width:701px)').addEventListener('change', e => {if(e.matches)setMenu(false);});

  const form=document.getElementById('contactForm');
  if(!form)return;
  // Existing public identifiers, not API secrets. Preserve template contracts.
  const EMAILJS_CONFIG={PUBLIC_KEY:'Go-vtUf71j3PA33qf',SERVICE_ID:'service_p0bsyob',TEMPLATE_ID_ADMIN:'template_o30ufj9',TEMPLATE_ID_AUTOREPLY:'template_x2allpa'};
  if(window.emailjs)window.emailjs.init({publicKey:EMAILJS_CONFIG.PUBLIC_KEY,limitRate:{id:'19logix-contact',throttle:10000}});
  const el=id=>document.getElementById(id);
  const status=el('formStatus'), button=el('contactSubmitBtn');
  let sending=false,lastAttempt=0;
  const rules={
    cName:()=>el('cName').value.trim().length>=2?'':'Please enter your name (at least 2 characters).',
    cEmail:()=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(el('cEmail').value.trim())?'':'Please enter a valid email address.',
    cPhone:()=>!el('cPhone').value.trim()||/^[+0-9()\s.-]{7,40}$/.test(el('cPhone').value.trim())?'':'Please check the phone number.',
    cSubject:()=>el('cSubject').value?'':'Choose a service, or ask us to help define the approach.',
    cMessage:()=>el('cMessage').value.trim().length>=10?'':'Please describe the problem in at least 10 characters.',
    cConsent:()=>el('cConsent').checked?'':'Please confirm that we may respond to your enquiry.'
  };
  function validate(id){const error=rules[id]();el(id+'Error').textContent=error;el(id).setAttribute('aria-invalid',String(Boolean(error)));el(id).classList.toggle('is-invalid',Boolean(error));return !error;}
  Object.keys(rules).forEach(id=>{el(id).addEventListener('blur',()=>validate(id));el(id).addEventListener(el(id).type==='checkbox'||el(id).tagName==='SELECT'?'change':'input',()=>{if(el(id).getAttribute('aria-invalid')==='true')validate(id);});});
  const params=new URLSearchParams(location.search);
  const service=params.get('service');
  if([...el('cSubject').options].some(o=>o.value===service))el('cSubject').value=service;
  window.logixKnowledge.then(data=>{
    const id=params.get('case');
    const item=data.case_studies.find(c=>c.id===id)||(data.research.id===id?data.research:null);
    if(item){el('cCaseStudy').value=item.name;if(!el('cMessage').value)el('cMessage').value='I would like to discuss a system related to '+item.name+'.\n\nOur business problem: ';}
  }).catch(()=>{});
  form.addEventListener('submit',async event=>{
    event.preventDefault();if(sending)return;status.textContent='';
    if(el('cWebsite').value.trim()){status.textContent='We could not submit this form. Please email hello@19logix.com.';return;}
    const invalid=Object.keys(rules).filter(id=>!validate(id));if(invalid.length){el(invalid[0]).focus();return;}
    if(Date.now()-lastAttempt<10000){status.textContent='Please wait a few seconds before trying again.';return;}
    if(!window.emailjs){status.textContent='The email service could not load. Please try again or email hello@19logix.com.';return;}
    sending=true;lastAttempt=Date.now();button.disabled=true;button.querySelector('.btn-text').textContent='Sending your enquiry…';
    el('cServiceName').value=el('cSubject').selectedOptions[0].textContent;
    el('cNameAlias').value=el('cName').value.trim();el('cEmailAlias').value=el('cEmail').value.trim();
    const templateParams={name:el('cNameAlias').value,email:el('cEmailAlias').value,from_name:el('cNameAlias').value,from_email:el('cEmailAlias').value,phone:el('cPhone').value.trim()||'Not provided',company:el('cCompany').value.trim()||'Not provided',subject:el('cServiceName').value,budget:el('cBudget').value,message:el('cMessage').value.trim(),timeline:el('cTimeline').value.trim(),case_study:el('cCaseStudy').value};
    try{
      const result=await window.emailjs.sendForm(EMAILJS_CONFIG.SERVICE_ID,EMAILJS_CONFIG.TEMPLATE_ID_ADMIN,form);
      if(result.status!==200)throw new Error('The provider did not confirm acceptance.');
      form.hidden=true;el('contactSuccess').hidden=false;el('contactSuccess').focus();
      // Auto-reply failure never changes the accepted-enquiry result.
      window.emailjs.send(EMAILJS_CONFIG.SERVICE_ID,EMAILJS_CONFIG.TEMPLATE_ID_AUTOREPLY,templateParams,{limitRate:{id:'19logix-autoreply',throttle:10000}}).catch(()=>{});
      form.reset();
    }catch(error){status.textContent=error?.status===429?'The email service is receiving too many requests. Please wait and try again, or email hello@19logix.com.':'Your enquiry could not be confirmed. Your text is still here—try again, or email hello@19logix.com.';}
    finally{sending=false;button.disabled=false;button.querySelector('.btn-text').textContent='Send your enquiry';}
  });
})();
