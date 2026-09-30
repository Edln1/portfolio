const galleries = {"synapses": {"title": "Synapses", "images": [{"src": "assets/synapses/companion-ui.webp", "caption": "Companion Ui"}, {"src": "assets/synapses/inside-synapses.webp", "caption": "Inside Synapses"}, {"src": "assets/synapses/invite.webp", "caption": "Invite"}]}, "ivanta": {"title": "Ivanta", "images": [{"src": "assets/ivanta/departure.webp", "caption": "Departure"}, {"src": "assets/ivanta/flight-deck.webp", "caption": "Flight Deck"}, {"src": "assets/ivanta/homeworld.webp", "caption": "Homeworld"}, {"src": "assets/ivanta/host.webp", "caption": "Host"}, {"src": "assets/ivanta/orbit.webp", "caption": "Orbit"}, {"src": "assets/ivanta/spaceport.webp", "caption": "Spaceport"}, {"src": "assets/ivanta/street.webp", "caption": "Street"}]}, "nexora": {"title": "Nexora", "images": [{"src": "assets/nexora/ai-voice-recorder.webp", "caption": "Ai Voice Recorder"}, {"src": "assets/nexora/ar99-display-glasses.webp", "caption": "Ar99 Display Glasses"}, {"src": "assets/nexora/commerce.webp", "caption": "Commerce"}, {"src": "assets/nexora/gadgets.webp", "caption": "Gadgets"}, {"src": "assets/nexora/index.webp", "caption": "Index"}, {"src": "assets/nexora/levitating-speaker.webp", "caption": "Levitating Speaker"}, {"src": "assets/nexora/lightfield-frame.webp", "caption": "Lightfield Frame"}, {"src": "assets/nexora/nexus-hub.webp", "caption": "Nexus Hub"}, {"src": "assets/nexora/product.webp", "caption": "Product"}, {"src": "assets/nexora/shop.webp", "caption": "Shop"}, {"src": "assets/nexora/technology.webp", "caption": "Technology"}, {"src": "assets/nexora/wearables.webp", "caption": "Wearables"}]}};
const dialog=document.querySelector('#gallery');
const content=document.querySelector('#gallery-content');
document.querySelectorAll('[data-gallery]').forEach(button=>button.addEventListener('click',()=>{
 const project=galleries[button.dataset.gallery];
 document.querySelector('#gallery-title').textContent=project.title;
 content.replaceChildren(...project.images.map(item=>{
 const figure=document.createElement('figure'),image=document.createElement('img'),caption=document.createElement('figcaption');
 image.src=item.src;image.alt=project.title+' — '+item.caption;image.loading='lazy';caption.textContent=item.caption;
 figure.append(image,caption);return figure;
 }));
 dialog.showModal();dialog.scrollTop=0;document.body.classList.add('modal-open');
}));
document.querySelector('.close-gallery').addEventListener('click',()=>dialog.close());
dialog.addEventListener('click',event=>{const r=dialog.getBoundingClientRect();if(event.target===dialog&&(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom))dialog.close();});
dialog.addEventListener('close',()=>document.body.classList.remove('modal-open'));
document.querySelectorAll('video').forEach(video=>video.addEventListener('play',()=>document.querySelectorAll('video').forEach(other=>{if(other!==video)other.pause();})));
document.querySelector('#year').textContent=new Date().getFullYear();

// A single player keeps each film in focus and prevents simultaneous playback.
const screeningPlayer=document.querySelector('#screening-player');
document.querySelectorAll('[data-film]').forEach(button=>button.addEventListener('click',()=>{
 if(button.getAttribute('aria-pressed')==='true'){screeningPlayer.focus();return;}
 screeningPlayer.pause();
 screeningPlayer.poster='assets/video/'+button.dataset.film+'-poster.webp';
 screeningPlayer.querySelector('source').src='assets/video/'+button.dataset.film+'.mp4';
 screeningPlayer.setAttribute('aria-label',button.dataset.title);
 screeningPlayer.load();
 document.querySelector('#screening-title').textContent=button.dataset.title;
 document.querySelector('#screening-description').textContent=button.dataset.description;
 document.querySelector('#screening-category').textContent=button.dataset.category;
 document.querySelector('#screening-duration').textContent=button.dataset.duration;
 document.querySelectorAll('[data-film]').forEach(row=>{const active=row===button;row.setAttribute('aria-pressed',String(active));row.querySelector('.programme-action').textContent=(active?'Selected':'Watch')+' ↗';});
 screeningPlayer.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
}));

// Additional captured Synapses product views.
galleries.synapses.images.push(...[{"src": "assets/synapses/app-chat.webp", "caption": "Chat workspace"}, {"src": "assets/synapses/ava-alternate-portrait.webp", "caption": "Ava — alternate portrait on mobile"}]);
