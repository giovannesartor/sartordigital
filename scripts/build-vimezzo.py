"""Build the localized, static Vimezzo case from reviewed copy and existing site chrome.
Run from the repository root with Python 3 and beautifulsoup4.
"""
from pathlib import Path
from bs4 import BeautifulSoup
from html import escape as esc
from urllib.parse import urljoin, urlsplit
import json, re

content = json.loads(Path('docs/vimezzo-content.json').read_text())
origin='https://sartordigital.online'
asset='/assets/vimezzo/'
def e(x): return esc(x, quote=True)
def pairs(items, cls='vc-rows'):
 return '<div class="'+cls+'">'+''.join('<article><h3>'+e(h)+'</h3><p>'+e(p)+'</p></article>' for h,p in items)+'</div>'
def section(id,title,intro,body=''):
 return f'<section class="vc-section" id="{id}"><div class="vc-wrap"><header class="vc-section-head"><h2>{e(title)}</h2><p>{e(intro)}</p></header>{body}</div></section>'
for locale,c in content.items():
 s=BeautifulSoup(Path(c['source']).read_text(),'html.parser')
 # Reuse existing, localized navigation and theme/motion controls; no other page redesign.
 s.html['lang']=c['lang']
 s.body['class']=['interior-page','experience-interior','vimezzo-case']
 for tag in s.select('head script[type="application/ld+json"],head link[rel="canonical"],head link[rel="alternate"],head meta[property^="og:"],head meta[name^="twitter:"]'):tag.decompose()
 s.title.string=c['title'];s.select_one('meta[name="description"]')['content']=c['meta']
 # Preserve path resolution from the localized source when moving into a nested route.
 for tag in s.select('[href],[src]'):
  for attr in ('href','src'):
   if not tag.has_attr(attr):continue
   val=tag[attr]
   if not val or val.startswith(('#','/','https:','http:','mailto:','data:','tel:')):continue
   tag[attr]=urlsplit(urljoin(origin+'/'+c['source'],val)).path+(('?'+urlsplit(val).query) if urlsplit(val).query else '')+(('#'+urlsplit(val).fragment) if urlsplit(val).fragment else '')
 for a in s.select('.nav-links a.active'):a.attrs.pop('class',None)
 for a,other in zip(s.select('.lang-pill a'),content.values()):a['href']=other['route']
 url=origin+c['route'];og=origin+asset+'og-'+locale+'.png'
 head=f'<link rel="canonical" href="{url}"><meta name="robots" content="index,follow"><meta property="og:type" content="website"><meta property="og:site_name" content="Sartor Digital"><meta property="og:title" content="{e(c["title"])}"><meta property="og:description" content="{e(c["meta"])}"><meta property="og:url" content="{url}"><meta property="og:locale" content="{c["lang"].replace("-","_")}"><meta property="og:image" content="{og}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="Vimezzo Studio — Sartor Digital"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="{e(c["title"])}"><meta name="twitter:description" content="{e(c["meta"])}"><meta name="twitter:image" content="{og}"><link rel="stylesheet" href="/assets/vimezzo/case.css?v=20261130">'
 for other in content.values():head+=f'<link rel="alternate" hreflang="{other["lang"]}" href="{origin+other["route"]}">'
 head+=f'<link rel="alternate" hreflang="x-default" href="{origin+content["pt"]["route"]}">'
 schema={'@context':'https://schema.org','@graph':[{'@type':'WebPage','@id':url,'url':url,'name':c['title'],'description':c['meta'],'inLanguage':c['lang'],'primaryImageOfPage':og,'about':{'@id':url+'#software'}},{'@type':'SoftwareApplication','@id':url+'#software','name':'Vimezzo Studio','url':'https://vimezzo.com','description':c['short'],'applicationCategory':'MultimediaApplication','operatingSystem':'macOS (Apple Silicon)','creativeWorkStatus':c['status'],'creator':{'@type':'Organization','name':'Sartor Digital','url':origin},'image':og},{'@type':'BreadcrumbList','itemListElement':[{'@type':'ListItem','position':1,'name':'Sartor Digital','item':origin+c['home']},{'@type':'ListItem','position':2,'name':c['portfolio'],'item':origin+c['home']+'#cases'},{'@type':'ListItem','position':3,'name':'Vimezzo Studio','item':url}]}]}
 head+='<script type="application/ld+json">'+json.dumps(schema,ensure_ascii=False)+'</script>'
 for tag in list(BeautifulSoup(head,'html.parser').contents):s.head.append(tag)
 main=s.select_one('main'); main.clear()
 headline='<br>'.join(e(x) for x in c['headline'].split('\n'))
 facts=''.join(f'<div><dt>{e(k)}</dt><dd>{e(v)}</dd></div>' for k,v in c['facts'])
 waveform=''.join(f'<span style="--h:{18+(i*17%47)}%;--i:{i}"></span>' for i in range(64))
 body=f'''<section class="vc-hero" id="vimezzo"><div class="vc-wrap"><a class="vc-back" href="{c['home']}#cases">{e(c['back'])}</a><div class="vc-heading"><div><img class="vc-logo vc-logo-dark" src="{asset}logo-dark.svg" alt="Vimezzo" width="380" height="64"><img class="vc-logo vc-logo-light" src="{asset}logo-light.svg" alt="Vimezzo" width="380" height="64"><p class="vc-product-name">Vimezzo Studio</p><h1>{headline}</h1></div><div class="vc-intro"><span class="vc-status">{e(c['status'])}</span><p>{e(c['intro'])}</p><a class="btn-primary" href="https://vimezzo.com" target="_blank" rel="noopener noreferrer">{e(c['visit'])}<svg viewBox="0 0 24 24" class="sd-icon" aria-hidden="true"><path d="M5 19 19 5M5 5h14v14" fill="none" stroke="currentColor" stroke-width="1.65"/></svg></a><small>{e(c['stageNote'])}</small></div></div><figure class="vc-stage"><div class="vc-stage-top"><span>Vimezzo Studio</span><span>macOS / Apple Silicon</span></div><img src="{asset}studio-library.webp" alt="{e(c['imageAlt'])}" width="1440" height="951" fetchpriority="high"><figcaption>{e(c['capture'])}</figcaption></figure><dl class="vc-facts">{facts}</dl></div></section>'''
 body+=section('purpose',c['problemTitle'],c['problem'],f'<div class="vc-solution"><h3>{e(c["solutionTitle"])}</h3><p>{e(c["solution"])}</p></div>')
 flow=''.join(f'<li><span>{i+1:02}</span><strong>{e(x)}</strong></li>' for i,x in enumerate(c['flow']))
 body+=f'<section class="vc-flow vc-section" id="workflow"><div class="vc-wrap"><h2>{e(c["flowTitle"])}</h2><div class="vc-wave" aria-hidden="true">{waveform}<i></i></div><ol>{flow}</ol><p class="vc-note">{e(c["flowNote"])}</p></div></section>'
 body+=section('validated',c['proofTitle'],c['proofIntro'],pairs(c['proof']))
 body+=section('gallery',c['galleryTitle'],c['galleryNote'],f'<div class="vc-gallery"><figure><a href="{asset}studio-library.webp" target="_blank" rel="noopener"><img src="{asset}studio-library.webp" alt="{e(c["imageAlt"])}" width="1440" height="951" loading="lazy"></a><figcaption>{e(c["library"])}</figcaption></figure><figure><a href="{asset}studio-clip-review.webp" target="_blank" rel="noopener"><img src="{asset}studio-clip-review.webp" alt="{e(c["reviewAlt"])}" width="1220" height="850" loading="lazy"></a><figcaption>{e(c["review"])}</figcaption></figure></div>')
 film='studio-qa-'+c['productLocale']
 body+=section('demo',c['demoTitle'],c['demoNote'],f'<video class="vc-film" controls playsinline preload="none" poster="{asset+film}.webp" aria-label="{e(c["videoLabel"])}" width="1920" height="1080"><source src="{asset+film}.mp4" type="video/mp4"><a href="{asset+film}.mp4">{e(c["videoFallback"])}</a></video>')
 body+=section('roadmap',c['roadmapTitle'],c['roadmapIntro'],pairs(c['roadmap']))
 body+=section('intelligence',c['aiTitle'],c['aiIntro'],pairs(c['ai'],'vc-ai'))
 body+=section('engineering',c['engineeringTitle'],c['engineeringIntro'],pairs(c['engineering']))
 body+=section('audience',c['differenceTitle'],c['difference'])
 plans='<div class="vc-plans">'+''.join(f'<div><h3>{e(n)}</h3><p>{e(p)}</p></div>' for n,p in c['plans'])+'</div>'
 body+=section('licensing',c['commercialTitle'],c['commercialIntro'],plans+f'<p class="vc-note">{e(c["priceNote"])}</p><div class="vc-commercial"><p>{e(c["trial"])}</p><p>{e(c["extras"])}</p></div>')
 download='/es-es/descargar' if locale=='es' else '/'+c['productLocale']+'/download'
 body+=section('follow',c['endTitle'],c['endText'],f'<div class="vc-end-actions"><a class="btn-primary" href="https://vimezzo.com" target="_blank" rel="noopener noreferrer">{e(c["visit"])}</a><a class="btn-ghost" href="https://vimezzo.com{download}" target="_blank" rel="noopener noreferrer">{e(c["availability"])}</a><a href="https://docs.vimezzo.com/{c["productLocale"]}" target="_blank" rel="noopener noreferrer">{e(c["docs"])}</a></div><p class="vc-credit">{e(c["credit"])}<br>{e(c["updated"])}</p>')
 for tag in list(BeautifulSoup(body,'html.parser').contents):main.append(tag)
 script=s.new_tag('script',src='/assets/vimezzo/case.js?v=20261130');s.body.append(script)
 early=s.new_tag('script');early.string="try{document.documentElement.dataset.theme=localStorage.getItem('sd-theme')||(matchMedia('(prefers-color-scheme: light)').matches?'light':'dark')}catch{}";s.head.insert(1,early)
 path=Path(c['route'].strip('/'))/'index.html';path.parent.mkdir(parents=True,exist_ok=True);path.write_text(str(s).replace('viewbox=','viewBox='))

 # Add the new project without changing existing project content.
 home=Path('index.html' if locale=='pt' else locale+'/index.html');html=home.read_text()
 match=re.search(r'(<script[^>]*id="explorer-data"[^>]*>)(.*?)(</script>)',html,re.S)
 data=json.loads(match[2]);existing=[p for p in data['projects'] if p['name']!='Vimezzo Studio']
 prefix='' if locale=='pt' else '../'
 project={'name':'Vimezzo Studio','url':'https://vimezzo.com','category':'audiovisual','tag':c['tag']+' · '+c['status'],'description':c['short'],'tags':c['tags'],'image':prefix+'assets/vimezzo/studio-library.webp','capture':c['capture'],'caseUrl':c['route'],'detailLabel':c['detail'],'visitLabel':c['visit'],'story':''}
 data['projects']=[project]+existing
 html=html[:match.start(2)]+json.dumps(data,ensure_ascii=False)+html[match.end(2):]
 hs=BeautifulSoup(html,'html.parser');section_tag=hs.select_one('.project-explorer')
 # Serialize only this section to keep unrelated HTML untouched.
 toolbar=section_tag.select_one('.explorer-filters')
 if not toolbar.select('[data-category="audiovisual"]'):
  b=hs.new_tag('button',attrs={'class':'explorer-filter','data-category':'audiovisual','aria-pressed':'false','type':'button'});b.string=c['category'];toolbar.append(b)
 section_tag.select_one('.explorer-total b').string=str(len(data['projects']))
 project_list=section_tag.select_one('.project-list');old_buttons=project_list.select('.project-choice')
 for b in old_buttons:
  if b.select_one('strong').text=='Vimezzo Studio':b.decompose()
 for i,b in enumerate(project_list.select('.project-choice'),1):b['data-project']=str(i);b['aria-pressed']='false';b.select_one('.choice-num').string=f'{i+1:02}'
 button=BeautifulSoup(str(old_buttons[-1]),'html.parser').select_one('button');button['data-project']='0';button['aria-pressed']='true';button.select_one('.choice-num').string='01';button.select_one('img')['src']=project['image'];button.select_one('strong').string=project['name'];button.select_one('small').string=c['category'];project_list.insert(0,button)
 section_tag.select_one('.project-title').string=project['name'];section_tag.select_one('.project-tag').string=project['tag'];section_tag.select_one('.project-description').string=project['description'];section_tag.select_one('.project-image')['src']=project['image'];section_tag.select_one('.project-image')['alt']=c['capture'];section_tag.select_one('.project-image')['height']='951';section_tag.select_one('.stage-caption').string=c['capture'];section_tag.select_one('.screen-domain').string='vimezzo.com';section_tag.select_one('.explorer-visit')['href']=project['url'];section_tag.select_one('.explorer-visit').contents[0].replace_with(c['visit']+' ');section_tag.select_one('.explorer-detail').contents[0].replace_with(c['detail']+' ')
 tags=section_tag.select_one('.project-tags');tags.clear()
 for t in c['tags']: x=hs.new_tag('span');x.string=t;tags.append(x)
 counter=section_tag.select_one('.project-counter');counter.contents[-1].replace_with(' '+str(len(data['projects'])))
 detail=section_tag.select_one('.explorer-detail');detail.name='a';detail.attrs.pop('type',None);detail['href']=c['route']
 old=section_tag.select_one('.vimezzo-case-link')
 if old:old.decompose()
 oldsec=re.search(r'<section\b[^>]*class="section project-explorer".*?</section>',html,re.S)
 assert oldsec
 html=html[:oldsec.start()]+str(section_tag).replace('viewbox=','viewBox=')+html[oldsec.end():]
 html=html.replace('assets/explorer.js?v=experience-20261116','assets/explorer.js?v=vimezzo-20261130')
 home.write_text(html)

sm=Path('sitemap.xml').read_text()
sm=re.sub(r'\s*<url>\s*<loc>https://sartordigital.online/(?:en/|es/)?portfolio/vimezzo-studio/</loc>.*?</url>','',sm,flags=re.S)
entries=''
for c in content.values():
 entries+='  <url>\n    <loc>'+origin+c['route']+'</loc>\n'
 for other in content.values():entries+=f'    <xhtml:link rel="alternate" hreflang="{other["lang"]}" href="{origin+other["route"]}"/>\n'
 entries+=f'    <xhtml:link rel="alternate" hreflang="x-default" href="{origin+content["pt"]["route"]}"/>\n    <lastmod>2026-11-30</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.8</priority>\n  </url>\n'
Path('sitemap.xml').write_text(sm.replace('</urlset>',entries+'</urlset>'))
