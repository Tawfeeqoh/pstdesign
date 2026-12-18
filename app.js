const projects=[
{id:'hisvah',name:'Hisvah',category:'Brand identity',color:'#d3af37',ink:'#15130c',cover:'hisvah-5',pages:[4,11,12,14,15,16,17,18],intro:'Hisvah’s identity, from the mark to the materials.',description:'A black and gold identity for a brand working across different industries. An angular H becomes the starting point for a complete family of marks, patterns and applications.',scope:'Identity · Art direction · Brand applications',pdf:'1SKDIxjYBRpAl-SDR_977Z3giJQFKv39d'},
{id:'pvium',name:'Pvium',category:'Brand identity',color:'#14b0f7',ink:'#061218',cover:'pvium-9',pages:[8,4,10,13,16,17,18,19],intro:'Logo, colour and campaign design for Pvium.',description:'The P mark appears across digital campaigns, merchandise and outdoor mockups. Blue, green and black connect the different applications.',scope:'Visual identity · Logo system · Campaign design',pdf:'1BmXGTt2Cj37_iyuv72r14WPcdlxkFKnf'},
{id:'vp',name:'VP Solution',category:'Brand identity',color:'#1a6480',ink:'#ffffff',cover:'vp-2',pages:[1,7,16,22,23,26,27,28,29,30],intro:'VP Solution’s retail identity.',description:'A red and blue VP monogram for a technology and general merchandise retailer, with applications across signage, product campaigns, print and packaging.',scope:'Brand strategy · Identity · Retail applications',pdf:'1cPbDlMVb0bLTi0Zzjv-wEL50dGtyU4hd'},
{id:'nj',name:'Numbers & Jpegs',category:'Brand identity',color:'#40196d',ink:'#ffffff',cover:'nj-6',pages:[1,3,7],intro:'An N, a J and an image symbol.',description:'A logo and purple colour system for a Web3 community. The N and J share a single mark, with a small image symbol above the J.',scope:'Logo design · Visual identity · Social applications',pdf:'1I8EFy6glemRH8d5qOeyfHOLrI5S46vko'},
{id:'hair-identity',name:'Hisvah Hair',category:'Brand identity',color:'#c7ad59',ink:'#17150e',cover:'hair-identity-7',pages:[1,2,3,4,5,6,8,9,10,11,12],intro:'Hisvah Hair Collection.',description:'Identity, packaging and campaign designs for Hisvah Hair.',scope:'Identity · Packaging · Campaigns',pdf:'1FBzyu1LcP_2DBX8DACwMjjDPo_bWRGJc'}
];
const posters = window.POSTERS;
const asset=n=>window.ASSETS?.[n+'.webp']||`assets/${n}.webp`;
const page=location.pathname.split('/').pop()||'index.html';
const header=()=>`<a class="skip" href="#main">Skip to content</a><header><a class="logo" href="index.html" aria-label="PST home">pst</a><nav aria-label="Main navigation">${[['work.html','Work'],['gallery.html','Posters'],['about.html','About'],['contact.html','Let’s talk']].map(([href,text])=>`<a href="${href}" ${page===href?'aria-current="page"':''}>${text}</a>`).join('')}</nav><a class="header-cta" href="contact.html">Start a project</a></header>`;
const footer = () => `
<footer class="folio-footer">
  <div class="footer-rule"><span>Ishola Sunday</span><span>Brand identity & graphic design</span></div>
  <div class="footer-desk">
    <div class="footer-wordmark" aria-hidden="true"><span>p</span><span>s</span><span>t</span></div>
    <div class="contact-folio">
      <div class="contact-card-front">
        <span class="contact-card-logo">pst</span>
        <div><strong>Ishola Sunday</strong><span>Graphic designer</span></div>
        <button class="turn-card" type="button" aria-expanded="false" aria-controls="card-details">Turn for contact details</button>
      </div>
      <div class="contact-card-back" id="card-details" hidden>
        <div class="contact-card-heading"><span>Keep in touch</span><button class="close-card" type="button">Turn back</button></div>
        <a href="https://wa.me/2349128485030" target="_blank" rel="noopener"><span>WhatsApp</span><small>+234 912 848 5030</small></a>
        <a href="https://www.instagram.com/pst_graphic/" target="_blank" rel="noopener"><span>Instagram</span><small>@pst_graphic</small></a>
        <a href="https://x.com/pst_design" target="_blank" rel="noopener"><span>X</span><small>@pst_design</small></a>
        <a class="card-brief" href="contact.html">Send a project brief</a>
      </div>
    </div>
  </div>
  <div class="footer-colophon"><span>© ${new Date().getFullYear()} PST Design</span><a href="work.html">Project index</a><a href="contact.html">Enquiries</a><a href="privacy.html">Privacy</a></div>
</footer>
<a class="whatsapp-fab" href="https://wa.me/2349128485030" target="_blank" rel="noopener" aria-label="Chat with PST Design on WhatsApp"><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 3a9 9 0 0 0-7.8 13.5L3 21l4.6-1.2A9 9 0 1 0 12 3Zm0 2a7 7 0 1 1-3.6 13l-.4-.2-2.7.7.7-2.6-.3-.4A7 7 0 0 1 12 5Zm-2.7 3.2c-.2 0-.5.1-.7.3-.6.6-1 1.6-.7 2.7.4 1.5 1.6 3.2 3.1 4.4 1.3 1 2.6 1.5 3.7 1.4.8-.1 1.6-.6 1.9-1.3.1-.3 0-.6-.3-.8l-1.6-.8c-.3-.1-.6 0-.8.2l-.5.6c-1-.5-2-1.5-2.5-2.5l.6-.6c.2-.2.3-.5.2-.8l-.7-1.6c-.1-.3-.4-.5-.7-.5Z"/></svg><span>WhatsApp</span></a>`;

const spread = (project, index) => {
  const palettes = [
    { paper: '#d3af37', ink: '#13110a' },
    { paper: '#91bdcb', ink: '#07191d' },
    { paper: '#e6e5df', ink: '#14355e' },
    { paper: '#8f6bb4', ink: '#180a30' }
  ];
  const palette = palettes[index % palettes.length];
  const images = [project.cover, ...project.pages.slice(-3).map(number => `${project.id}-${number}`)];
  return `<article class="project-spread spread-${project.id}" style="background:${palette.paper};color:${palette.ink}" data-project="${project.id}" data-views='${JSON.stringify(images)}'>
    <h3 class="spread-title"><a href="project.html?id=${project.id}">${project.name}</a></h3>
    <div class="spread-artboard">
      <button class="spread-main" data-lightbox="${images[0]}"><img src="${asset(images[0])}" alt="${project.name} design application" loading="lazy"></button>
      <button class="spread-detail" data-lightbox="${images[2]}"><img src="${asset(images[2])}" alt="${project.name} printed materials" loading="lazy"></button>
      <div class="spread-controls"><button class="change-view" type="button" aria-label="Change ${project.name} artwork">Change view</button><span class="view-count" aria-live="polite">1 / ${images.length}</span></div>
    </div>
    <div class="spread-foot"><span>${project.scope}</span><a href="project.html?id=${project.id}">View project</a></div>
  </article>`;
};
const card=p=>`<a class="work-card" href="project.html?id=${p.id}"><div class="work-image"><img src="${asset(p.cover)}" alt="${p.name} brand design application" loading="lazy"><img class="work-alternate" src="${asset(p.id+'-'+p.pages[p.pages.length-2])}" alt="" loading="lazy" aria-hidden="true"></div><div class="card-meta"><div><h3>${p.name}</h3><p>${p.category}</p></div></div></a>`;
const head=(label,title,desc='')=>`<section class="page-head reveal"><p class="eyebrow">${label}</p><h1 class="page-title">${title}</h1>${desc?`<p>${desc}</p>`:''}</section>`;
const dialog=`<dialog class="lightbox" aria-label="Design viewer"><button class="close" autofocus>Close ×</button><img alt=""><div class="lightbox-controls"><button class="previous" aria-label="Previous design">Previous</button><span class="caption"></span><button class="next" aria-label="Next design">Next</button></div></dialog>`;

// Print Ring: prints sweep round the wordmark once, then settle away and
// leave the existing hero prints in place. Decorative, so aria-hidden.
function printRing() {
  const prints = [...projects.map(project => project.cover),
    ...[...new Set(posters.map(poster => poster.brand))].slice(0, 5)
      .map(brand => posters.find(poster => poster.brand === brand).asset)];
  return `<div class="print-ring" aria-hidden="true"><div class="print-ring-wheel">${prints.map((print, index) =>
    `<span class="print-ring-print" style="--ring-angle:${index * 36}deg"><img src="${asset(print)}" alt="" ${index > 2 ? 'loading="lazy"' : ''}></span>`).join('')}</div></div>`;
}

// Print Gallery: a curved poster wall above the full gallery. The wall is a
// curated walk through the brands; every poster stays in the grid below.
function printGalleryWall(home = false) {
  const brands = [...new Set(posters.map(poster => poster.brand))];
  const picks = brands.map(brand => posters.find(poster => poster.brand === brand));
  posters.forEach((poster, index) => {
    if (picks.length < 12 && index % 17 === 5 &&
        !picks.some(pick => pick.asset === poster.asset)) picks.push(poster);
  });
  const stage = `<div class="print-gallery-stage"><div class="print-gallery-stage">${picks.map((poster, index) => `<button type="button" class="print-gallery-poster" data-lightbox="${poster.asset}" data-brand="${poster.brand}" aria-label="${poster.brand} campaign design, pick ${index + 1} of ${picks.length}"><img src="${asset(poster.asset)}" alt="${poster.brand} campaign design" ${index > 2 ? 'loading="lazy"' : ''} draggable="false"></button>`).join('')}</div><div class="print-gallery-controls"><button type="button" class="print-gallery-prev">Previous</button><span class="print-gallery-caption" aria-live="polite">Pick 1 of ${picks.length} · ${picks[0].brand}</span><button type="button" class="print-gallery-next">Next</button></div>`;
  // On the homepage the wall sits inside the existing Posters & campaigns
  // section, so it brings no heading of its own, just the hint.
  if (home) return `<div class="print-gallery print-gallery--home" aria-label="Poster gallery wall"><p class="print-gallery-hint">Drag to walk the wall. Tap a poster to centre it, tap it again to open it.</p>${stage}</div>`;
  return `<section class="print-gallery" aria-label="Poster gallery wall"><div class="print-gallery-head"><h2>The poster <i>wall.</i></h2><p>Drag to walk the wall. Tap a poster to centre it, tap it again to open it.</p></div>${stage}</section>`;
}

function home(){return `<section class="hero"><div class="hero-top tiny"><span>Brand identity & visual design</span><div class="hero-tools"><span id="drag-help">Drag the prints</span><button type="button" class="reset-prints">Reset</button></div></div><h1 class="hero-name" aria-label="PST Design">P<span class="s">S</span>T</h1>${printRing()}<a aria-describedby="drag-help" draggable="false" class="hero-card one" href="project.html?id=hisvah"><img src="${asset('hisvah-5')}" alt="Explore Hisvah’s identity"></a><a aria-describedby="drag-help" draggable="false" class="hero-card two" href="project.html?id=pvium"><img src="${asset('pvium-9')}" alt="Explore Pvium’s visual identity"></a><a aria-describedby="drag-help" draggable="false" class="hero-card three" href="project.html?id=vp"><img src="${asset('vp-28')}" alt="Explore VP Solution’s packaging"></a><div class="hero-bottom"><a href="#selected" class="round-link">View the projects</a></div></section>${servicesMarquee()}<section class="selected-spreads" id="selected"><div class="spread-intro"><h2>Brand <i>identities.</i></h2><a href="work.html">Project index</a></div>${projects.slice(0,4).map(spread).join('')}</section><section class="designer-note" id="designer"><div class="designer-name"><span>Ishola</span><strong>Sunday</strong></div><div class="designer-description"><div class="pst-stats"><div class="pst-stat"><strong data-count="${projects.length}">${projects.length}</strong><span>Brand identities</span></div><div class="pst-stat"><strong data-count="${posters.length}">${posters.length}</strong><span>Posters & campaigns</span></div></div><a href="about.html">Meet the designer</a></div></section><section class="poster-preview"><div class="section-title"><h2>Posters <i>& campaigns.</i></h2><div class="marquee-actions"><a href="gallery.html">Open the gallery</a></div></div>${printGalleryWall(true)}</section>`;}
function servicesMarquee() {
  const services = ['Brand identity','Visual design','Packaging','Campaign graphics','Social & campaign design','Presentations','Posters'];
  const group = copy => `<div class="services-marquee-group" ${copy ? 'aria-hidden="true"' : ''}>${services.map(service => `<span>${service}</span><i aria-hidden="true">✦</i>`).join('')}</div>`;
  return `<section class="services-marquee" aria-label="Services: ${services.join(', ')}"><div class="services-marquee-lane" aria-hidden="true">${group(false)}${group(true)}</div></section>`;
}

function gallery() {
  const brands = [...new Set(posters.map(poster => poster.brand))];
  const fan = ['Phoenix Ecosystem','Credme','ITH Holding'].map(brand => posters.find(poster => poster.brand === brand));
  return `<section class="poster-gallery-opening"><div><h1>Posters<span>& campaigns.</span></h1><p>${posters.length} designs</p></div><div class="gallery-fan">${fan.map(poster=>`<button class="fan-poster" data-lightbox="${poster.asset}"><img src="${asset(poster.asset)}" alt="${poster.brand} campaign design"></button>`).join('')}</div></section>${printGalleryWall()}<section class="poster-room"><div class="gallery-toolbar"><div class="filters paper-tabs" role="group" aria-label="Filter posters by brand">${['All',...brands].map((brand,index)=>`<button class="filter ${index===0?'active':''}" data-filter="${brand}" aria-pressed="${index===0}"><span class="paper-tab-name">${brand}</span><small>${brand==='All'?posters.length:posters.filter(poster=>poster.brand===brand).length}</small></button>`).join('')}</div><div class="gallery-modes" aria-label="Gallery layout"><button type="button" data-layout="wall" aria-pressed="true">Wall</button><button type="button" data-layout="sheet" aria-pressed="false">Contact sheet</button></div></div><div class="gallery-grid poster-wall" data-layout="wall">${posters.map((poster,index)=>`<button class="gallery-tile" data-brand="${poster.brand}" data-lightbox="${poster.asset}" ${index>=24?'hidden':''}><img src="${asset(poster.asset)}" alt="${poster.brand} campaign design ${index+1}" loading="lazy"><span>${poster.brand}</span></button>`).join('')}</div><div class="gallery-end"><p class="gallery-results" aria-live="polite">24 of ${posters.length}</p><button class="more-posters" type="button">More posters</button></div></section>`;
}

function about(){return head('About','ISHOLA<br>SUNDAY.')+`<section class="about-page"><div class="studio-collage"><a href="project.html?id=hisvah"><img src="${asset('hisvah-18')}" alt="Hisvah business card designs"></a><a href="project.html?id=vp"><img src="${asset('vp-29')}" alt="VP Solution stationery designs"></a><a href="project.html?id=pvium"><img src="${asset('pvium-17')}" alt="Pvium brand applications"></a></div><div class="bio"><span class="eyebrow">pst_design</span><h2>Graphic designer.</h2><p>I’m Ishola Sunday. I design brand identities, packaging and campaign graphics.</p><div class="services-list"><p>Brand identity</p><p>Social & campaign design</p><p>Presentations</p></div><a class="round-link" href="contact.html">Tell me about your idea </a></div></section>`;}
function contact(){return head('Contact','LET’S TALK.','Send me a brief, or ask about a project.')+`<section class="contact-page"><div class="contact-info"><a href="https://wa.me/2349128485030" target="_blank" rel="noopener">WhatsApp</a><a href="https://www.instagram.com/pst_graphic/" target="_blank" rel="noopener">Instagram / @pst_graphic</a><a href="https://x.com/pst_design" target="_blank" rel="noopener">X / @pst_design</a></div><form class="enquiry"><label for="name">Your name</label><input id="name" name="name" required autocomplete="name" maxlength="100" placeholder="Your name"><label for="brand">Brand or project</label><input id="brand" name="brand" required maxlength="160" placeholder="Brand or project name"><label for="brief">Project details</label><textarea id="brief" name="brief" required rows="3" maxlength="2500" placeholder="What do you need designed, and when?"></textarea><label class="consent"><input type="checkbox" name="consent" required><span>I agree that PST Design may use the details above to respond to my enquiry, as explained in the <a href="privacy.html">Privacy Notice</a>.</span></label><button type="submit">Let’s talk on WhatsApp </button><p class="form-note">This prepares your message in WhatsApp. You can review it before sending.</p><a id="message-link" hidden target="_blank" rel="noopener">Open your prepared WhatsApp message</a></form></section>`;}
function project(){const p=projects.find(x=>x.id===new URLSearchParams(location.search).get('id'));if(!p)return `<div class="notfound"><h1>Project not found.</h1><a href="work.html">Explore the work</a></div>`;document.title=`${p.name} — PST Design`;document.body.style.background=p.color;document.body.style.color=p.ink;const next=projects[(projects.indexOf(p)+1)%projects.length];return `<section class="project-hero reveal"><a class="tiny" href="work.html">All projects</a><h1>${p.name}</h1><span class="eyebrow">${p.category} / Ishola Sunday</span><img class="project-cover" src="${asset(p.cover)}" alt="${p.name} brand application"></section><section class="project-intro"><div><span class="eyebrow">The project</span><dl><dt>Discipline</dt><dd>${p.scope}</dd><dt>Designer</dt><dd>Ishola Sunday</dd></dl><a class="tiny" style="text-decoration:underline" href="https://drive.google.com/file/d/${p.pdf}/view" target="_blank" rel="noopener">View original presentation</a></div><div><p>${p.intro}</p><div style="font-size:17px;line-height:1.5;max-width:650px">${p.description}</div></div></section><div class="project-body">${p.pages.map((n,i)=>`<button data-lightbox="${p.id}-${n}"><img src="${asset(p.id+'-'+n)}" alt="${p.name} identity presentation, image ${i+1}" loading="lazy"></button>`).join('')}</div><a class="next-project" href="project.html?id=${next.id}"><span class="eyebrow">Up next</span><strong>${next.name}</strong></a>`;}
let content=page==='gallery.html'?gallery():page==='about.html'?about():page==='contact.html'?contact():page==='project.html'?project():page==='work.html'?head('Brand identity','THE WORK.')+`<section class="selected-spreads">${projects.map(spread).join('')}</section>`:home();
document.getElementById('app').innerHTML=header()+`<main id="main">${content}</main>`+footer()+dialog;
let galleryItems=[],current=0,returnFocus;
const modal=document.querySelector('.lightbox');
function showImage(animate=false){const b=galleryItems[current];modal.querySelector('img').src=asset(b.dataset.lightbox);modal.querySelector('img').alt=b.querySelector('img').alt;modal.querySelector('.caption').textContent=`${current+1} / ${galleryItems.length}`;if(animate&&!window.matchMedia('(prefers-reduced-motion: reduce)').matches){modal.querySelector('img').animate([{opacity:.35,transform:'translateX(10px)'},{opacity:1,transform:'translateX(0)'}],{duration:200,easing:'cubic-bezier(0.23, 1, 0.32, 1)'});}}
document.querySelectorAll('[data-lightbox]').forEach(b=>b.addEventListener('click',()=>{galleryItems=b.closest('.gallery-fan')?[...document.querySelectorAll('.gallery-fan [data-lightbox]')]:b.closest('.print-gallery-stage')?[...document.querySelectorAll('.print-gallery-stage [data-lightbox]')]:[...document.querySelectorAll('[data-lightbox]')].filter(x=>!x.hidden&&!x.closest('[data-marquee-copy]')&&!x.closest('.gallery-fan')&&!x.closest('.print-gallery-stage'));current=galleryItems.findIndex(x=>x.dataset.lightbox===b.dataset.lightbox);returnFocus=b;showImage();modal.showModal();document.body.classList.add('modal-open');}));
modal.querySelector('.close').addEventListener('click',()=>modal.close());modal.addEventListener('close',()=>{document.body.classList.remove('modal-open');returnFocus?.focus();});modal.addEventListener('click',e=>{if(e.target===modal&&e.offsetY<0)modal.close();});function move(delta,animate=true){current=(current+delta+galleryItems.length)%galleryItems.length;showImage(animate);}modal.querySelector('.previous').onclick=()=>move(-1);modal.querySelector('.next').onclick=()=>move(1);modal.addEventListener('keydown',e=>{if(e.key==='ArrowRight')move(1,false);if(e.key==='ArrowLeft')move(-1,false);});
let galleryLimit = 24;
let activeBrand = 'All';
function updateGallery() {
  const tiles = [...document.querySelectorAll('.gallery-tile')];
  const matching = tiles.filter(tile => activeBrand === 'All' || tile.dataset.brand === activeBrand);
  tiles.forEach(tile => { tile.hidden = true; });
  matching.slice(0,galleryLimit).forEach(tile => { tile.hidden = false; });
  document.querySelector('.gallery-results').textContent = `${Math.min(galleryLimit,matching.length)} of ${matching.length}`;
  document.querySelector('.more-posters').hidden = galleryLimit >= matching.length;
  document.dispatchEvent(new Event('posters-filtered'));
}
document.querySelectorAll('[data-filter]').forEach(button => button.addEventListener('click', () => {
  activeBrand = button.dataset.filter;
  galleryLimit = 24;
  document.querySelectorAll('[data-filter]').forEach(item => {
    item.classList.toggle('active',item===button);
    item.setAttribute('aria-pressed',String(item===button));
  });
  const rail = button.parentElement;
  const left = button.offsetLeft - rail.offsetLeft;
  if (left < rail.scrollLeft + 20 || left + button.offsetWidth > rail.scrollLeft + rail.clientWidth - 20) {
    rail.scrollTo({left: Math.max(0,left - (rail.clientWidth-button.offsetWidth)/2), behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth"});
  }
  updateGallery();
}));
document.querySelector('.more-posters')?.addEventListener('click', () => {
  galleryLimit += 24;
  updateGallery();
});
document.querySelectorAll('[data-layout]').forEach(button => {
  if (!button.matches('button')) return;
  button.addEventListener('click', () => {
    document.querySelector('.poster-wall').dataset.layout = button.dataset.layout;
    document.querySelectorAll('.gallery-modes button').forEach(item => item.setAttribute('aria-pressed',String(item===button)));
    document.dispatchEvent(new Event('posters-filtered'));
  });
});
if (page === 'gallery.html') document.body.classList.add('gallery-page');
document.querySelector('.enquiry')?.addEventListener('submit',e=>{e.preventDefault();const d=new FormData(e.target);const message=`Hi PST, I’m ${d.get('name').trim()}.\n\nProject: ${d.get('brand').trim()}\n\n${d.get('brief').trim()}`;const url='https://wa.me/2349128485030?text='+encodeURIComponent(message);const link=document.getElementById('message-link');link.href=url;link.hidden=false;window.open(url,'_blank','noopener');});
