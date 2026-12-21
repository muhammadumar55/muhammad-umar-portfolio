import fs from 'node:fs'
import vm from 'node:vm'
const read=p=>fs.readFileSync(p,'utf8'),write=(p,data)=>fs.writeFileSync('dist/'+p,data)
// Keep generated pages and public assets together in dist.
for (const dir of ['dist/covers', 'dist/clients']) fs.mkdirSync(dir, {recursive:true})
for (const file of ['app.js','style.css','reviews.js']) fs.copyFileSync(file, 'dist/'+file)
for (const file of fs.readdirSync('assets')) {
  if (!/\.(jpe?g|png|pdf)$/i.test(file)) continue
  const target = file.startsWith('client-') ? 'clients/'+file.slice(7)
    : /^\d/.test(file) ? 'covers/'+file : file
  fs.copyFileSync('assets/'+file, 'dist/'+target)
}
const raw=read('dist/app.js')
const {info,images,services,repos}=vm.runInNewContext(raw.slice(0,raw.indexOf('const $='))+raw.slice(raw.indexOf('const names='),raw.indexOf('let current='))+raw.slice(raw.indexOf('const services='),raw.indexOf("$('#serviceList').replaceChildren"))+';({info,images,services,repos})')
const stories={1:'legacy-server-recovery',5:'fanvil-woocommerce-catalog',40:'carnivoreplate-php',22:'sealcargo',16:'field-gatherer',21:'laravel-react-store',43:'cakecastle'}
const paths=['laravel-react-development','wordpress-woocommerce','linux-server-administration','website-migration']
write('routes.js','const stories='+JSON.stringify(stories)+',paths='+JSON.stringify(paths))
let domain=process.env.SITE_URL||process.env.VERCEL_PROJECT_PRODUCTION_URL||process.env.VERCEL_URL||'muhammad-umar-portfolio.mereaisle256.chatgpt.site'
const base=new URL(domain.includes('://')?domain:'https://'+domain).origin
const preview=process.env.VERCEL_ENV==='preview'
let urls=[]
const person={'@type':'Person',name:'Muhammad Umar',url:base+'/',jobTitle:'Full-Stack Developer and Linux Administrator',sameAs:['https://github.com/muhammadumar55','https://www.linkedin.com/in/muhammad-umar-machrani55/','https://www.fiverr.com/umarmachran1','https://www.upwork.com/freelancers/~01a21e696ca886ee3d','https://kwork.com/user/web_agency_55'],knowsAbout:['PHP','Laravel','React','Linux','WordPress','WooCommerce']}
const esc=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;')
function meta(path,title,desc,data,image='orbit.png'){
 let url=base+path;urls.push(url)
 return '<title>'+esc(title)+'</title><meta name="description" content="'+esc(desc)+'"><meta name="robots" content="'+(preview?'noindex,follow':'index,follow,max-image-preview:large')+'"><link rel="canonical" href="'+url+'"><meta property="og:title" content="'+esc(title)+'"><meta property="og:description" content="'+esc(desc)+'"><meta property="og:type" content="website"><meta property="og:url" content="'+url+'"><meta property="og:image" content="'+base+'/'+image+'"><meta name="twitter:card" content="summary_large_image"><link rel="icon" href="/favicon.svg"><script type="application/ld+json">'+JSON.stringify({'@context':'https://schema.org',url,...data}).replaceAll('<','\\u003c')+'</script>'
}
const groups=[[16,21,22,40],[5,43],[1],[1,5]]
const scope=[
['What we’ll define first','Which roles need access, what information each screen collects and what happens when a request fails. For a store, that means mapping the cart, order history and admin permissions before building the API.','Send your key user flows, existing API documentation and a rough launch window.'],
['How I approach a store','I start with the action your customer needs to take. A catalog may need a product-specific enquiry form. A retail store needs clear prices and a reliable checkout. I test the chosen flow across mobile and desktop.','Share your store URL, product count and the steps where customers get stuck.'],
['What I check','I review service health, resource usage and recent changes to isolate the problem. For legacy software, I look at runtime compatibility and how to separate older dependencies from other applications.','Tell me the operating system, affected services and symptoms. Keep passwords and access keys out of your message.'],
['Planning a move','I inventory files, databases, scheduled jobs, email and DNS records. We agree on a backup, a cutover window and a rollback plan. After the move I check critical actions such as orders, sign-ins and uploads.','Send the current and target hosting platforms, approximate data size and downtime constraints.']]
const workLink=i=>'<a href="/work/'+stories[i]+'/">'+esc(info[i][0])+' ↗</a>'
const serviceLink=i=>'<a href="/services/'+paths[i]+'/">'+esc(services[i][0])+' ↗</a>'
function page(path,header,title,body){
 let dir=path.slice(1);fs.mkdirSync('dist/'+dir,{recursive:true})
 write(dir+'index.html','<!doctype html><html lang=en><head><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1">'+header+'<link rel=stylesheet href="/style.css"></head><body><main class="wrap detail"><a href="/">← Muhammad Umar</a><h1>'+esc(title)+'</h1>'+body+'<hr><h2>Have a similar project?</h2><a class="btn wa" href="https://wa.me/923486969703?text='+encodeURIComponent('Hi Umar, I would like to discuss '+title)+'">Discuss on WhatsApp ↗</a> <a class="btn" href="/#contact">Contact Umar</a></main></body></html>')
}
const homeMeta=meta('/','Muhammad Umar | Full Stack Developer & Linux Administrator','Get a site back online, fix a failing checkout or turn manual orders into a working web app. See Muhammad Umar’s client work and discuss your project.',{'@type':'ProfilePage',mainEntity:person})
for(let [i,n] of Object.entries(stories)){
 let [title,desc,...rest]=info[i],path='/work/'+n+'/',image=images[i][0]
 let related=groups.flatMap((g,j)=>g.includes(+i)?[j]:[])
 page(path,meta(path,title+' | '+services[related[0]][0]+' – Muhammad Umar',desc,{'@type':'CreativeWork',name:title,description:desc,creator:person,image:base+'/'+image},image),title,'<p>'+desc+'</p><img src="/'+image+'" alt="'+esc(title)+' project overview"><h2>Implementation</h2>'+rest.map(x=>'<p>'+x+'</p>').join('')+(repos[i]||[]).map(r=>'<a href="https://github.com/muhammadumar55/'+r+'">'+r+' ↗</a>').join(' ')+images[i].slice(1).map((x,j)=>'<img loading=lazy src="/'+x+'" alt="'+esc(title)+' screenshot '+(j+2)+'">').join('')+'<h2>Related services</h2>'+related.map(serviceLink).join(' ')+' <a href="/#work">All projects ↗</a>')
}
services.forEach(([title,desc],i)=>{
 let path='/services/'+paths[i]+'/',[heading,processText,ask]=scope[i]
 page(path,meta(path,title+' | Muhammad Umar',desc,{'@type':'Service',name:title,serviceType:title,description:desc,provider:person}),title,'<p>'+desc+'</p><h2>'+heading+'</h2><p>'+processText+'</p><h2>Selected projects</h2>'+groups[i].map(workLink).join(' ')+'<h2>What to share</h2><p>'+ask+'</p>')
})
let h=read('home.html').replace(/<title>.*?<link rel=stylesheet/,homeMeta+'<link rel=stylesheet').replace('<div id=serviceList></div>','<div id=serviceList>'+services.map(([n,d],i)=>'<details><summary>'+n+'</summary><p>'+d+'</p>'+serviceLink(i)+'</details>').join('')+'</div>').replace('<button class=btn id=expand></button>','<button class=btn id=expand></button><details class=directory><summary>Read the case studies</summary>'+Object.keys(stories).map(workLink).join(' ')+'</details>').replace('<img src="orbit.png"','<img fetchpriority=high src="orbit.png"')
write('index.html',h)
write('robots.txt','User-agent: *\nAllow: /\nSitemap: '+base+'/sitemap.xml\n')
write('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+urls.map(u=>'<url><loc>'+u+'</loc></url>').join('')+'</urlset>')
write('404.html','<!doctype html><html lang=en><title>Page not found | Muhammad Umar</title><meta name=robots content=noindex><meta name=viewport content="width=device-width,initial-scale=1"><link rel=stylesheet href=/style.css><main class="wrap detail"><h1>Page not found.</h1><a href="/">Return to Muhammad Umar’s portfolio →</a></main></html>')
write('favicon.svg','<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><title>Muhammad Umar | Full Stack Developer &amp; Linux Administrator</title><rect width="40" height="40" rx="9" fill="#060709"/><path stroke="white" fill="none" stroke-width="3" d="M5 30V10L13 22 21 10V23Q21 30 27 30T33 23V10"/></svg>')
console.log(urls.length+' pages built for '+base)
