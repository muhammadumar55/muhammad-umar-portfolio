const avatars={"srao": "clients/srao.jpeg", "bassdude17": "clients/bassdude17.jpeg", "eric33333": "clients/eric33333.jpeg", "movses-martirosyan": "clients/movses-martirosyan.jpeg", "isabella_ava03": "clients/isabella_ava03.jpeg", "autoflow_pro": "clients/autoflow_pro.png", "tommylee2015": "clients/tommylee2015.jpeg", "Douli": "clients/Douli.jpeg", "amalivie": "clients/amalivie.jpeg", "SrbTiger": "clients/SrbTiger.jpeg"};
const projects=[[1, "Busuyi Guitar infrastructure recovery", 1, "Restored legacy applications from a CentOS disk on an Ubuntu host using virtual machines and Docker.", "L + F"], [5, "Fanvil.pk", 2, "Built a responsive WordPress and WooCommerce catalog with Elementor product pages and Contact Form 7 enquiries.", "L + K"], [40, "CarnivorePlate", 3, "Built a nutrition questionnaire and personalized meal-plan workflow in PHP.", "L + U"], [22, "SealCargo", 3, "React frontend for a cargo service.", "L"], [16, "Requirements gathering app", 3, "React interface for collecting project requirements.", "L"], [21, "React and Laravel shop", 3, "An e-commerce application pairing a React storefront with a Laravel backend.", "L"], [3, "Endurize", 1, "Moved a fitness portal from Leaseweb to Bluehost and connected GitHub deployments after diagnosing server issues.", "L + F"], [43, "CakeCastle-PK", 3, "Built the bakery frontend using HTML, CSS and JavaScript.", "L + U"], [23, "Punjab E-Buses Routes", 3, "React project introducing a route guide for electric bus users in Punjab.", "L"], [2, "Linux systems foundations", 4, "A lab covering binary representation, data transmission and Linux command-line text processing.", "L + F"], [6, "WooCommerce pricing repair", 2, "Traced PHP warnings and checked quantity thresholds and tiered pricing through the cart.", "L + F"], [9, "Wi-Fi HaLow", 1, "Resolved Xubuntu driver and firmware issues with Morse Micro hardware.", "L + F"], [10, "Squid forensics lab", 4, "Matched proxy logs to cached objects and recovered a PDF in a controlled lab.", "L + F"], [13, "OpenVPN", 1, "Investigated firewall routing and performance issues affecting VPN connections.", "L + F"], [14, "WooCommerce performance", 2, "Investigated checkout delays.", "L + F"], [17, "Ubuntu desktop recovery", 1, "Diagnosed high CPU usage and restored desktop responsiveness.", "L + F"], [18, "Unity camera tools", 4, "Built C# camera and movement controls using MelonLoader.", "L + F"], [19, "WireGuard and Omada", 1, "Connected an Omada router to a remote WireGuard server.", "L + F"], [20, "PayMoney \u00d7 PlayTube", 3, "Diagnosed a failed payment integration between a video platform and payment processor.", "L + F"], [24, "AlishaHijabOutfit", 2, "WordPress fashion site.", "L"], [25, "TeamLine", 3, "PHP application for tennis club management.", "L"], [26, "WordPress DNS repair", 2, "Resolved subdomain routing and conflicting redirects on a Hetzner server.", "L + F"], [28, "RTR Sells Homes", 2, "WordPress real estate site with hosting and domain migration work.", "L"], [31, "Lucy Movers", 2, "WordPress site for a moving business.", "L"], [32, "Take Dubai Junk Removal", 2, "WordPress service website for a Dubai junk removal provider.", "L"], [33, "Ubuntu dedicated server", 1, "Documented a hardening architecture for Ubuntu 24.04.", "L + F"], [35, "SoftNexus Technologies", 2, "Adapted an Envato template kit with Elementor and configured outgoing mail for a software company.", "L + U"], [36, "EarthHired", 2, "Built a WordPress platform for creative freelancers.", "L + U"], [37, "Fortivec", 2, "Customized and launched a construction engineering company website.", "L + U"], [38, "KynderHive", 2, "Created a WordPress website for healthcare professionals.", "L + U"], [39, "School attendance", 3, "Developed a web-based attendance system in core PHP.", "L + U"], [41, "EstateClosure", 2, "Developed a WordPress site for legal services and digital products.", "L + U"], [42, "Sudoku solver", 4, "C++ programming project for solving Sudoku puzzles.", "L"], [44, "Ubuntu cloud hardening", 1, "Illustrated layered protection for a DigitalOcean server.", "L + F"], [45, "Self-hosted RMM", 1, "Deployed a self-hosted remote monitoring and management system.", "L + F"], [46, "Home lab networking", 4, "Combined firewall and host protections in a home lab.", "L + F"], [47, "Hotel management", 3, "Laravel management application for hospitality.", "L"], [48, "Kali VM on Apple Silicon", 1, "Diagnosed an architecture mismatch and boot problems in UTM/QEMU on an M2 Mac.", "L + F"], [49, "Momos Hub", 2, "Customized a restaurant website for an Asian fast-food menu using WordPress and WooCommerce.", "L + U"], [50, "Detail Your Ride", 2, "WordPress website for automotive detailing.", "L"], [51, "Sara\u2019s Collection", 2, "Built a responsive WooCommerce fashion storefront.", "U"], [52, "Brydan Woods", 2, "Developed a WordPress site for a construction company.", "U"], [53, "Corniche Watches", 2, "Built an e-commerce site for a luxury watch brand.", "U"], [4, "Legacy site redesign", 2, "Updated Praise Tube, Sleek Guitars and WAO Guitars with responsive Tailwind templates while preserving existing PHP and database workflows.", "L + F"], [7, "Business email migration", 1, "Moved mailboxes to Zoho, configured email authentication and connected listmonk to Amazon SES and SNS.", "L + F"], [8, "Legacy media recovery", 1, "Rebuilt an isolated PHP runtime, imported 158 database tables and converted over 335 FLV videos to MP4 using FFmpeg.", "L + F"], [11, "VPS to home lab", 1, "Moved WordPress, PrestaShop and streaming workloads behind Cloudflare Tunnel.", "L + F"], [12, "VPS infrastructure migration", 1, "Documented a hosting transition and server setup.", "L + F"], [15, "Basketball notifications", 3, "Created Telegram alerts for live basketball events.", "L + F"], [27, "Debugging workflow", 3, "A walkthrough of isolating errors and refactoring code.", "L + F"], [29, "Smart Solutions", 2, "WordPress business website.", "L"], [30, "Development to production", 1, "Connected a local development workflow to a production environment.", "L + F"], [34, "Caticoin", 3, "Laravel project.", "L"]];
const images={"1": ["covers/1.jpeg"], "5": ["covers/5.jpeg"], "40": ["covers/40.png", "covers/40-1.png", "covers/40-2.png", "covers/40-3.png", "covers/40-4.png"], "22": ["covers/22.jpeg"], "16": ["covers/16.jpeg"], "21": ["covers/21.jpeg"], "3": ["covers/3.jpeg"], "43": ["covers/43.png", "covers/43-1.png", "covers/43-2.png", "covers/43-3.png"], "23": ["covers/23.jpeg"], "2": ["covers/2.jpeg"], "6": ["covers/6.jpeg"], "9": ["covers/9.jpeg"], "10": ["covers/10.jpeg"], "13": ["covers/13.jpeg"], "14": ["covers/14.jpeg"], "17": ["covers/17.jpeg"], "18": ["covers/18.jpeg"], "19": ["covers/19.jpeg"], "20": ["covers/20.jpeg"], "24": ["covers/24.jpeg"], "25": ["covers/25.jpeg"], "26": ["covers/26.jpeg"], "28": ["covers/28.jpeg"], "31": ["covers/31.jpeg"], "32": ["covers/32.jpeg"], "33": ["covers/33.jpeg"], "35": ["covers/35.png", "covers/35-1.png", "covers/35-2.png", "covers/35-3.png"], "36": ["covers/36.png", "covers/36-1.png", "covers/36-2.png", "covers/36-3.png"], "37": ["covers/37.png", "covers/37-1.png", "covers/37-2.png"], "38": ["covers/38.png", "covers/38-1.png", "covers/38-2.png", "covers/38-3.png", "covers/38-4.png"], "39": ["covers/39.png", "covers/39-1.png", "covers/39-2.png", "covers/39-3.png", "covers/39-4.png"], "41": ["covers/41.png", "covers/41-1.png", "covers/41-2.png", "covers/41-3.png", "covers/41-4.png"], "42": [], "44": ["covers/44.jpeg"], "45": ["covers/45.jpeg"], "46": ["covers/46.jpeg"], "47": ["covers/47.jpeg"], "48": ["covers/48.jpeg"], "49": ["covers/49.png"], "50": ["covers/50.jpeg"], "51": ["covers/51.png", "covers/51-1.png"], "52": ["covers/52.png", "covers/52-1.png"], "53": ["covers/53.png", "covers/53-1.png"], "4": ["covers/4.jpeg"], "7": ["covers/7.jpeg"], "8": ["covers/8.jpeg"], "11": ["covers/11.jpeg"], "12": ["covers/12.jpeg"], "15": ["covers/15.jpeg"], "27": ["covers/27.jpeg"], "29": ["covers/29.jpeg"], "30": ["covers/30.jpeg"], "34": ["covers/34.jpeg"]};
const $=s=>document.querySelector(s),gh='https://github.com/muhammadumar55',profiles=[
['GitHub',gh,'11 public repos','Laravel, React and Node.js'],
['LinkedIn','https://www.linkedin.com/in/muhammad-umar-machrani55/','3,079 followers','500+ connections · 50 projects'],
['Fiverr','https://www.fiverr.com/umarmachran1','5.0 / 5','Level 1 seller · 20 reviews'],
['Upwork','https://www.upwork.com/freelancers/~01a21e696ca886ee3d','100% Job Success','14 completed jobs'],
['Kwork','https://kwork.com/user/web_agency_55','4.65 / 5','17 orders completed · 35% repeat orders']]
const marks=['<svg viewBox="0 0 24 24"><path d="M12 0C5.37 0 0 5.37 0 12c0 5.3 3.44 9.8 8.21 11.39.6.11.82-.26.82-.58v-2.24c-3.34.73-4.04-1.42-4.04-1.42-.55-1.39-1.34-1.76-1.34-1.76-1.09-.75.08-.73.08-.73 1.21.08 1.84 1.24 1.84 1.24 1.07 1.83 2.81 1.3 3.5.99.11-.78.42-1.3.76-1.6-2.66-.3-5.46-1.33-5.46-5.93 0-1.31.47-2.38 1.24-3.22-.12-.3-.54-1.52.12-3.18 0 0 1.01-.32 3.3 1.23a11.5 11.5 0 016 0c2.29-1.55 3.3-1.23 3.3-1.23.66 1.66.24 2.88.12 3.18.77.84 1.24 1.91 1.24 3.22 0 4.61-2.81 5.62-5.48 5.92.43.38.81 1.11.81 2.24v3.3c0 .32.22.7.83.58A12 12 0 0012 0"/></svg>','<svg viewBox="0 0 24 24"><rect width="24" height="24" rx="3"/><text x="3" y="20" fill="#08090b" font-size="21" font-weight="bold">in</text></svg>']
const link=(url,name)=>'<a target="_blank" rel="noopener noreferrer" href="'+url+'">'+name+'</a>'
profiles.forEach(([n,url,v,d],i)=>{let title='<span class="platform p'+i+'">'+(marks[i]||'')+(i===4?'<b>K</b>WORK':i===2?'fiverr<span>.</span>':n)+'</span>';$('#social').innerHTML+=link(url,title);$('#cards').innerHTML+=link(url,'<div class=network>'+title+'</div><strong>'+v+'</strong>'+d);if(i>0)$('#channels').innerHTML+=link(url,n+' ↗')})
const names=['All work','Linux & DevOps','WordPress','Web apps','Labs'],info={
1:['Busuyi Guitar','Recovered legacy PHP sites and a video library from a retired server.','The sites relied on software that could no longer run on a standard hosting setup. I recovered the files from a CentOS disk and isolated the older PHP runtime in Docker on Ubuntu.','I imported 158 database tables and converted more than 335 videos to MP4 with FFmpeg. I also updated the layouts for WAO Guitars, Praise Tube and Sleek Guitars while retaining their existing workflows.'],
5:['Fanvil.pk','Buyers can compare telecom equipment on a phone and enquire about a specific model.','Buyers needed to compare equipment on mobile and ask about a specific model. I used WooCommerce for product data, Elementor for responsive layouts and Contact Form 7 for enquiries.','The buyer highlighted the responsive design, catalog setup and quality checks in their Kwork review.'],
40:['CarnivorePlate','A 14-question quiz that turns food preferences into a personalized PDF meal plan.','I connected a 14-question intake flow to PHP logic that processes responses and calculates BMI. The flow captures an email address and generates a PDF plan.','I integrated Sendlane for follow-up emails and connected the purchase journey to ClickBank.'],
22:['SealCargo','A sourcing tool for comparing suppliers, costs and product risks.','I built React screens for product qualification, supplier results, cost breakdowns and risk review. The Node.js backend uses Express routes for supplier requests, AI and email.','The interface breaks sourcing into individual decisions so users can review costs and risks before reaching the final report.'],
16:['Field Gatherer','An offline-first app for capturing software requirements on site.','I used IndexedDB and Dexie.js to store form entries and attachments on the device. After the first load the app can work offline.','Autosave, photo capture and requirement filters help teams keep field notes organized.'],
21:['Online store and order history','Customers can find products, manage a cart and revisit orders. Staff manage the catalog separately.','The storefront covers product discovery, cart management and order history. Laravel Sanctum protects customer orders and separates admin product management.'],
43:['CakeCastle-PK','A custom cake ordering experience for a bakery startup.','The HTML, CSS and JavaScript interface updates order totals as visitors change cake weight, then collects order details.']}
const repos={16:['requirements-gathering-app'],21:['ecommerce-frontend-reactjs','ecommerce-backend-laravel'],22:['sealcargo_frontend','sealcargo_backend'],23:['punjab-electric-bus-routes'],43:['cakecastle']}
let current=0,expanded=false,offset=0
function render(slide=false){if(!slide)offset=0;let limit=innerWidth<620?2:innerWidth<1000?4:6;
$('#filters').innerHTML=names.map((n,i)=>'<button aria-pressed="'+(current===i)+'" class="'+(current===i?'on':'')+'" data-filter="'+i+'">'+n+'</button>').join('')
let term=$('#search').value.trim().toLowerCase();let items=projects.filter(x=>(!current||current===x[2])&&[x[1],x[3],...(info[x[0]]||[])].join(' ').toLowerCase().includes(term));$('#results').textContent=items.length?items.length+' matching projects':'No matches. Try another search or category.';$('#grid').innerHTML=items.map(([i,n,c,d])=>{let [name,desc]=info[i]||[n,d],pic=[1,5,40,22].indexOf(i);return '<button class=tile data-id="'+i+'">'+cover(i,name)+'<label>'+names[c]+'</label><h3>'+name+' <span>↗</span></h3><p>'+desc+'</p></button>'}).join('')
rail($('#grid'),$('#workPager'),expanded,33);$('#expand').style.display=items.length>columns()?'flex':'none';$('#expand').textContent=expanded?'Show less ↑':'View all '+items.length+' projects ↓'}
render()
$('#filters').onclick=e=>{if(e.target.dataset.filter){current=+e.target.dataset.filter;expanded=false;render()}}
$('#expand').onclick=()=>{expanded=!expanded;render();if(!expanded)$('#work').scrollIntoView()}
const dialog=$('dialog')
$('#grid').onclick=e=>{let b=e.target.closest('.tile');if(!b)return;let [i,n,c,d,s]=projects.find(x=>x[0]===+b.dataset.id),[title,...body]=info[i]||[n,d];$('article').innerHTML='<label>'+names[c]+'</label><h2>'+title+'</h2>'+body.map(t=>'<p>'+t+'</p>').join('')+(repos[i]||[]).map(r=>link(gh+'/'+r,r+' ↗')).join('')+s.split(' + ').map(k=>link(({L:profiles[1][1]+'details/projects/',F:'https://www.fiverr.com/users/umarmachran1/portfolio',U:profiles[3][1],K:profiles[4][1]})[k],({L:'LinkedIn projects',F:'Fiverr portfolio',U:'Upwork',K:'Kwork'})[k]+' ↗')).join('');if(stories[i])$('article').insertAdjacentHTML('beforeend','<p><a class="btn" href="/work/'+stories[i]+'/">Read case study ↗</a></p>');dialog.showModal();gallery(i,title);dialog.scrollTop=0}
$('#close').onclick=()=>dialog.close();dialog.onclick=e=>{if(e.target===dialog)dialog.close()}
const services=[["Custom web applications", "Still copying orders into spreadsheets? I build tools that take an order once, calculate totals and generate the documents your team needs."], ["Storefronts and checkout fixes", "Customers dropping out at payment? I reproduce the problem on mobile and desktop, check the payment response and test that a successful order reaches your dashboard."], ["Linux server recovery", "Site down after a server update? I check the logs, isolate the failing service and verify that customers can sign in, upload files and complete orders again."], ["Website migrations", "Changing hosts? I move the files, database and email, test the new setup before switching traffic and prepare a way back if something goes wrong."]]
$('#serviceList').replaceChildren();services.forEach(([n,d],i)=>{$('#serviceList').insertAdjacentHTML('beforeend','<details><summary>'+n+'</summary><p>'+d+'</p><a href="#contact">Discuss this service ↗</a> · <a href="/services/'+paths[i]+'/">Explore service ↗</a></details>')})
const inquiry=$('#inquiry')
inquiry.addEventListener('input',e=>e.target.setCustomValidity(''))
inquiry.onsubmit=async e=>{
 e.preventDefault()
 const fields=inquiry.elements
 for(const id of ['client','message']){
  if(!fields[id].value.trim()){ fields[id].setCustomValidity('Please fill in this field.');fields[id].reportValidity();return }
 }
 const email=fields.email.value.trim()
 const text=['Hi Umar, I’m '+fields.client.value.trim()+'.',fields.message.value.trim(),email?'Email: '+email:''].filter(Boolean).join('\n\n')
 if(e.submitter?.id!=='copy'){
  window.open('https://wa.me/923486969703?text='+encodeURIComponent(text),'_blank','noopener,noreferrer')
  $('#notice').textContent='Press Send in WhatsApp to finish. If it didn’t open, use Copy message.'
  return
 }
 try{await navigator.clipboard.writeText(text);$('#notice').textContent='Message copied. Paste it into your preferred chat.'}
 catch{$('article').innerHTML='<h3>Copy your message</h3><textarea rows=8 readonly></textarea>'; $('article textarea').value=text;dialog.showModal();$('article textarea').select()}
}
$('#menu').onclick=()=>$('#menu').setAttribute('aria-expanded',$('nav').classList.toggle('open'))
$('nav').onclick=()=>{$('nav').classList.remove('open');$('#menu').setAttribute('aria-expanded','false')}
function highlight(){let a=[...document.querySelectorAll('nav a')];a.forEach(x=>x.classList.remove('active'));a.filter(x=>$(x.hash).getBoundingClientRect().top<160).pop()?.classList.add('active')}
addEventListener('scroll',highlight,{passive:true});highlight()
function clock(){$('time').textContent=new Date().toLocaleTimeString('en-GB',{timeZone:'Asia/Karachi',hour:'2-digit',minute:'2-digit'})+' PKT'}clock();setInterval(clock,15000)
if(matchMedia('(pointer:fine) and (prefers-reduced-motion:no-preference)').matches)$('.hero').onpointermove=e=>$('.art img').style.translate=(e.clientX/innerWidth-.5)*22+'px '+(e.clientY/innerHeight-.5)*20+'px'
function cover(id,name){
 if(id===42)return '<div class="cover puzzle"><div>'+Array.from({length:81},(_,i)=>'<b>'+((i*37)%7<3?'':(i%9+Math.floor(i/9)*3+Math.floor(i/27))%9+1)+'</b>').join('')+'</div><small>Sudoku · Puzzle preview</small></div>'
 return '<div class=cover><img loading=lazy src="'+images[id][0]+'" alt="'+name+'"></div>'
}
function gallery(i,title){
 const article=$('article'),photos=images[i]
 article.querySelector('h2').insertAdjacentHTML('afterend',cover(i,title))
 if(!photos.length)return
 let active=0,frame=article.querySelector('.cover'),img=frame.firstChild
 frame.tabIndex=0;frame.role='button';frame.title='Enlarge image'
 frame.onclick=()=>frame.classList.toggle('zoom')
 frame.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();frame.click()}}
 if(photos.length>1){
 frame.insertAdjacentHTML('afterend','<div class="pager bar"><button class=btn aria-label="Previous screenshot">←</button><span>1 / '+photos.length+'</span><button class=btn aria-label="Next screenshot">→</button></div>')
 const holder=document.createElement('div')
 holder.className='photos'
 frame.before(holder)
 holder.append(frame)
 photos.slice(1).forEach(url=>{const copy=frame.cloneNode(true);copy.firstChild.src=url;holder.append(copy)})
 holder.onclick=e=>e.target.closest('.cover')?.classList.toggle('zoom')
 holder.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();e.target.click()}}
 frame.onclick=frame.onkeydown=null
 rail(holder,holder.nextElementSibling,false,42,1)
 }
}
$('#search').oninput=()=>{expanded=false;render()}
let source=0,page=0
function feedback(){let per=innerWidth<700?1:2;
 const all=reviews.filter(r=>!source||r[0]===source)
 $('#sources').innerHTML=[0,2,3,4].map(i=>'<button class="btn '+(i?'p'+i:'')+'" data-source="'+i+'" aria-pressed="'+(i===source)+'">'+(i?profiles[i][0]:'All reviews')+' ('+(i?reviews.filter(r=>r[0]===i).length:reviews.length)+')</button>').join('')
 $('#feedback').replaceChildren()
 all.forEach(([platform,author,score,quote,user,job])=>{
 let card=document.createElement('div')
 card.className='testimonial'
 card.innerHTML='<div class=bar>'+link(profiles[platform][1],'<span class="p'+platform+'">'+profiles[platform][0]+' ↗</span>')+'<strong>'+('★'.repeat(score))+'</strong></div><blockquote></blockquote><small></small>'
 card.querySelector('blockquote').textContent='“'+quote+'”'
 const by=card.querySelector('small'),avatar=avatars[user]
 const name=document.createElement('b');name.textContent=user
 const badge=document.createElement(avatar?'img':'span')
 if(avatar){badge.src=avatar;badge.alt='';badge.loading='lazy'}else badge.textContent=user.slice(0,2).toUpperCase()
 by.append(badge,name);if(job)by.append(' · '+job)
 if(platform===2)by.append(' · '+new Intl.DisplayNames(['en'],{type:'region'}).of(author))
 $('#feedback').append(card)
 })
 rail($('#feedback'),$('#count').parentElement,false,23)
}
$('#sources').onclick=e=>{if(e.target.dataset.source){source=+e.target.dataset.source;page=0;feedback()}}
feedback()
function swipe(el,prev,next){
 let x=0,y=0
 el.addEventListener('touchstart',e=>{x=e.touches[0].clientX;y=e.touches[0].clientY},{passive:true})
 el.addEventListener('touchend',e=>{let dx=e.changedTouches[0].clientX-x,dy=e.changedTouches[0].clientY-y
 if(Math.abs(dx)>65&&Math.abs(dx)>Math.abs(dy)*2)(dx<0?next:prev)()},{passive:true})
}
swipe($('#grid'),()=>{if(!$('#workPager').hidden)$('#back').click()},()=>{if(!$('#workPager').hidden)$('#forward').click()})
swipe($('#feedback'),()=>$('#prev').click(),()=>$('#next').click())
swipe($('article'),()=>$('article .pager button')?.click(),()=>$('article .pager button:last-child')?.click())
rail($('#cards'),$('.railControl'),false,32)
let ticker=$('.tools div').cloneNode(true);ticker.ariaHidden='true';$('.tools').append(ticker)
if('IntersectionObserver' in window&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
 let observer=new IntersectionObserver(entries=>entries.forEach(({target,isIntersecting})=>{if(isIntersecting){target.classList.add('arrived');observer.unobserve(target)}}))
 document.querySelectorAll('section[id] h2,details,.split>div,.strip').forEach(x=>observer.observe(x))
}
let width=innerWidth
addEventListener('resize',()=>{if(width!==innerWidth){width=innerWidth;page=0;render();feedback();rail($("#cards"),$(".railControl"),false,32)}})


function columns(){return innerWidth<700?1:innerWidth<1000?2:3}
function rail(root,controls,staticView,speed,cols=columns()){
 const old=root.querySelector(':scope > .belt')
 if(old)root.replaceChildren(...old.querySelectorAll(':scope > :not([data-copy])'))
 const items=[...root.children]
 controls.hidden=staticView||items.length<=cols
 root.classList.toggle('moving',!controls.hidden)
 if(controls.hidden)return
 const belt=document.createElement('div')
 belt.className='belt'
 root.append(belt)
 belt.append(...items)
 for(const original of items.slice(0,cols)){
  const copy=original.cloneNode(true)
  copy.dataset.copy='1';copy.setAttribute('aria-hidden','true');copy.tabIndex=-1
  copy.querySelectorAll('a,button').forEach(x=>x.tabIndex=-1)
  belt.append(copy)
 }
 const step=(root.clientWidth+16)/cols
 belt.style.setProperty('--card',step-16+'px')
 const length=step*items.length
 const run=belt.animate([{transform:'translateX(0)'},{transform:'translateX(-'+length+'px)'}],{duration:length*1000/speed,iterations:Infinity,easing:'linear'})
 root.onmouseenter=()=>{if(matchMedia('(hover:hover)').matches)run.pause()}
 root.onmouseleave=()=>run.play()
 if(root.matches(':hover'))root.onmouseenter()
 const counter=controls.querySelector('span');if(counter)counter.hidden=true
 controls.querySelectorAll('button').forEach((button,i)=>button.onclick=()=>{
  run.currentTime=((run.currentTime||0)+(i?1:-1)*step*1000/speed+length*1000/speed)%(length*1000/speed)
 })
 belt.onfocusin=e=>{
 if(!e.target.matches(':focus-visible'))return
 const index=items.indexOf(e.target.closest('.belt > *'))
 if(index>=0)run.currentTime=index*step*1000/speed
 }
}
