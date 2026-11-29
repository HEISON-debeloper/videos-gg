import re,subprocess,json,html
from collections import defaultdict
pdf='../dl/ct100.pdf';out=[]
CODE=re.compile(r'^[0-9A-Z]{8,11}$')
for p in range(1,121):
  h=subprocess.run(['pdftotext','-bbox','-f',str(p),'-l',str(p),pdf,'-'],capture_output=True,text=True).stdout
  W=[(float(a),float(b),float(c),float(d),html.unescape(t)) for a,b,c,d,t in re.findall(r'xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">([^<]*)<',h)]
  txt=' '.join(w[4] for w in W)
  m=re.search(r'FIGURA\s*N[°ºO]\.?\s*(\d+\s?[A-E]?)\s*:\s*([^()]+?)\s*(\(|FIG\.|$)',txt)
  if not m: continue
  fig=m.group(1).replace(' ',''); fname=m.group(2).strip()
  heads=[w for w in W if w[4]=='TEC' and w[1]<120]
  for th in heads:
    cols={'TEC':(th[0]+th[2])/2}
    for name in ['S1D','K-TEC','UG','4T']:
      c=[w for w in W if w[4]==name and abs(w[1]-th[1])<12 and 0<w[0]-th[0]<70]
      if c: cols[name]=(c[0][0]+c[0][2])/2
    x0=th[0]-260; x1=max(cols.values())+8
    area=[w for w in W if x0<w[0]<x1+120 and w[1]>th[3]+3]
    yc=lambda w:(w[1]+w[3])/2
    seeds=sorted([w for w in area if CODE.match(w[4]) and w[2]<cols['TEC']-60],key=yc)
    ref=None;last=None
    for sd in seeds:
      ws=sorted(w for w in area if abs(yc(w)-yc(sd))<3.2)
      codes=[w for w in ws if CODE.match(w[4]) and w[2]<cols['TEC']-60 and not w[4].isdigit() or (CODE.match(w[4]) and len(w[4])==8 and w[2]<cols['TEC']-60)]
      if not codes: continue
      c=codes[0]
      pre=[w for w in ws if w[2]<=c[0]+0.1 and re.match(r'^\d{1,3}[A-Z]?$',w[4])]
      if pre: ref=pre[-1][4]
      desc=' '.join(w[4] for w in ws if w[0]>c[2] and w[2]<cols['TEC']-4)
      q={}
      for name,x in cols.items():
        v=[w for w in ws if abs((w[0]+w[2])/2-x)<4.5]
        q[name]=v[0][4] if v else ''
      obs=' '.join(w[4] for w in ws if w[0]>x1)
      if not desc and last and last['n']==ref: desc=last['desc']
      r=dict(page=p,fig=fig,figName=fname,n=ref,code=c[4],desc=desc,q=q,obs=obs)
      out.append(r);last=r
json.dump(out,open('all2.json','w'),ensure_ascii=False,indent=0)
tec=[r for r in out if r['q'].get('TEC') not in ('','-')]
json.dump(tec,open('tec2.json','w'),ensure_ascii=False,indent=0)
print(len(out),len(tec))
