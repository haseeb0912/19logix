#!/usr/bin/env python3
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit,unquote
import json,re,sys,xml.etree.ElementTree as ET,hashlib
ROOT=Path(__file__).resolve().parents[1];PUBLIC=ROOT/'public';fail=[];checks=0
class Page(HTMLParser):
 def __init__(self):super().__init__(convert_charrefs=True);self.ids=[];self.links=[];self.h1=0;self.canonical=[];self.title=False;self.description=[];self.scripts=[];self.ld=False;self.buf='';self.images=[]
 def handle_starttag(self,t,a):
  a=dict(a)
  if 'id'in a:self.ids.append(a['id'])
  if t=='h1':self.h1+=1
  if t=='title':self.title=True
  if t=='meta' and a.get('name')=='description':self.description.append(a.get('content'))
  if t=='link' and a.get('rel')=='canonical':self.canonical.append(a.get('href'))
  if t=='img':self.images.append(a)
  if t=='script' and a.get('type')=='application/ld+json':self.ld=True;self.buf=''
  for k in ('href','src'):
   if a.get(k):self.links.append((t,k,a[k]))
 def handle_data(self,d):
  if self.ld:self.buf+=d
 def handle_endtag(self,t):
  if t=='script' and self.ld:self.scripts.append(json.loads(self.buf));self.ld=False
pages={p.name:Page() for p in PUBLIC.glob('*.html')}
for name,p in pages.items():p.feed((PUBLIC/name).read_text())
def check(ok,msg):
 global checks
 checks+=1
 if not ok:fail.append(msg)
for name,p in pages.items():
 check(p.h1==1,name+': expected one H1')
 check(len(p.ids)==len(set(p.ids)),name+': duplicate id')
 check(p.title and len(p.description)==1,name+': title/description missing')
 expected='https://19logix.com/'+('' if name=='index.html' else name)
 check(p.canonical==[expected],name+': canonical mismatch')
 check(bool(p.scripts),name+': no structured data')
 for data in p.scripts:
  people=[x for x in data['@graph'] if x.get('@type')=='Person']
  check({(x['name'],x['jobTitle']) for x in people}=={('Sadaf Malik','CEO'),('Haseeb Mehar','Co-Founder & CTO')},name+': leadership mismatch')
 for im in p.images:check(all(x in im for x in ['alt','width','height']),name+': image missing dimensions/alt')
 for tag,attr,url in p.links:
  u=urlsplit(url)
  if u.scheme in ['mailto','tel']:continue
  if u.netloc and u.netloc!='19logix.com':continue
  if u.scheme and u.scheme not in ['http','https']:fail.append(name+': unexpected link scheme');continue
  target=unquote(u.path).lstrip('/') or (name if url.startswith('#') else 'index.html')
  check((PUBLIC/target).is_file(),name+': missing '+target)
  if u.fragment and target in pages:check(unquote(u.fragment)in pages[target].ids,name+': missing anchor '+target+'#'+u.fragment)
for css in (PUBLIC/'assets/css').glob('*.css'):
 for rel in re.findall(r'url\([\'\"]?([^\)\'\"]+)',css.read_text()):
  if not rel.startswith('data:'):check((css.parent/rel).is_file(),'Missing CSS resource '+rel)
for p in PUBLIC.rglob('*.json'):json.loads(p.read_text());checks+=1
json.loads((PUBLIC/'assets/images/favicon/site.webmanifest').read_text());checks+=1
ET.parse(PUBLIC/'sitemap.xml');checks+=1
sitemap=ET.parse(PUBLIC/'sitemap.xml').getroot();urls=[x.text for x in sitemap.iter('{http://www.sitemaps.org/schemas/sitemap/0.9}loc')]
check(len(urls)==14,'Sitemap must have 14 indexable pages')
check(not any('404.html'in x for x in urls),'404 should not be indexed')
k=json.loads((PUBLIC/'assets/data/company.json').read_text())
check(k==json.loads((PUBLIC/'api/site-knowledge.json').read_text()),'Browser/server facts differ')
check(len(k['services'])==5 and len(k['case_studies'])==4,'Incorrect services/case counts')
check(k['research']['classification']=='Research & Innovation','Research classification')
for c in k['case_studies']:
 text=(PUBLIC/('case-study-'+c['id']+'.html')).read_text()
 for m in c['metrics']:check(m['detail'].replace('&','&amp;')in text,'Missing exact outcome '+c['name'])
prohibited=re.compile(rb'hassan|munir|novapay|medicore|logiflow|stylehub|datapulse|edugo|remitfast|contractai|pharmalink',re.I)
for p in PUBLIC.rglob('*'):
 if not p.is_file():continue
 check(not prohibited.search(p.name.encode()),'Retired asset filename '+p.name)
 check(not prohibited.search(p.read_bytes()),'Retired identity/project in '+str(p.relative_to(PUBLIC)))
 check(not re.search(rb'AIza[0-9A-Za-z_-]{30,}',p.read_bytes()),'Possible provider credential in '+p.name)
check(hashlib.sha256((PUBLIC/'assets/images/logo.png').read_bytes()).hexdigest()=='6db3d59846ae52cfb3442ae36cc2645a166f90b007545b0bdd5d97d613d4a8d3','Original logo changed')
check(not(PUBLIC/'api/gemini-secret.php').exists(),'Private key file in deployable source')
report={'checks':checks,'failed':len(fail),'failures':fail,'pages':len(pages),'services':5,'case_studies':4,'research_items':1}
(ROOT/'qa/static-results.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps(report,indent=2));sys.exit(bool(fail))
