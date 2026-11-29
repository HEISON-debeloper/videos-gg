import re,subprocess,json,sys
pdf=sys.argv[1]; out=[]
code=r'([0-9A-Z]{8,11})'
for p in range(1,121):
  t=subprocess.run(['pdftotext','-layout','-f',str(p),'-l',str(p),pdf,'-'],capture_output=True,text=True).stdout
  m=re.search(r'FIGURA\s*N[°ºO]\.?\s*(\d+\s?[A-E]?)\s*:\s*(.+?)(\(\d/\d\s*\))?\s*$',t.split('\n')[0] if t else '',re.M)
  hdr=None
  for l in t.split('\n')[:6]:
    mm=re.search(r'FIGURA\s*N[°ºO]\.?\s*(\d+\s?[A-E]?)\s*:\s*([^\(]+)',l)
    if mm: hdr=(mm.group(1).replace(' ',''),mm.group(2).strip()); break
  if not hdr: continue
  ref=None;desc=''
  for l in t.split('\n'):
    mm=re.search(r'(?:^|\s)(\d{1,3}[A-Z]?)?\s+'+code+r'\s{1,}(.*?)\s{2,}((?:[\d\-]{1,2}\s+){4}[\d\-]{1,2})(\s{2,}.*)?$',l)
    if not mm: continue
    n,c,d,q,obs=mm.groups()
    if c.isdigit() and len(c)<8: continue
    if n: ref=n
    d=d.strip()
    if d and not re.fullmatch(r'[\d\-\s]+',d): desc=d
    qs=q.split()
    out.append(dict(page=p,fig=hdr[0],figName=hdr[1],n=ref,code=c,desc=desc if not d else d,tec=qs[0],obs=(obs or '').strip()))
json.dump(out,open('../work/all.json','w'),ensure_ascii=False,indent=0)
tec=[r for r in out if r['tec'] not in ('-','0')]
json.dump(tec,open('../work/tec.json','w'),ensure_ascii=False,indent=0)
print(len(out),len(tec))
