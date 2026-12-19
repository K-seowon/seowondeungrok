import pyoxigraph as ox, json, collections, os
s=ox.Store(); s.load(path='/home/claude/seowondeungrok/datasets/seowondeungrok.ttl',format=ox.RdfFormat.TURTLE)
NS='http://dh.aks.ac.kr/ontologies/seowondeungrok#'
TR=json.load(open('/mnt/user-data/uploads/aks-webpublish2026/omeka_volume/files/sync/seowondeungrok_translations.json'))
CM=json.load(open('coords_map.json'))
sh=lambda v: v.value.split('#')[-1] if isinstance(v,ox.NamedNode) else v.value
PR=collections.defaultdict(lambda: collections.defaultdict(list))
for q in s:
    if not isinstance(q.subject,ox.NamedNode) or not q.subject.value.startswith(NS): continue
    p=sh(q.predicate); o=q.object
    if p=='label' and isinstance(o,ox.Literal) and o.language=='en': continue
    PR[sh(q.subject)][p].append(sh(o))
props=lambda n: PR.get(n,{})
lab=lambda n:(props(n).get('label') or [n])[0]
def pmeta(p):
    pp=props(p); return dict(한자=(pp.get('hanjaName') or [''])[0],생몰=(pp.get('lifeSpan') or [''])[0],백과=(pp.get('externalURL') or [''])[0])
evsOf=collections.defaultdict(list)
for e,pp in PR.items():
    if 'Event' in pp.get('type',[]):
        for sw in pp.get('concernsSeowon',[]): evsOf[sw].append(e)
lst=[]
for S,evs in sorted(evsOf.items()):
    nodes={}; edges=[]
    def add(n,typ,**kw):
        if n not in nodes: nodes[n]=dict(id=n,type=typ,label=lab(n),**kw)
        return nodes[n]
    sp=props(S); c=CM.get(S,{})
    add(S,'seowon',meta=dict(소재지=(sp.get('locationLabel') or [''])[0],지역=lab(sp['hasRegion'][0]) if 'hasRegion' in sp else '',백과=(sp.get('externalURL') or [''])[0],lat=c.get('lat'),lon=c.get('lon')))
    nodes[S]['name']=c.get('title') or lab(S)
    for e in evs:
        ep=props(e)
        add(e,'event',etype=ep['eventType'][0])
        edges.append((e,S,'관련서원'))
        for p in ep.get('hasExistingEnshrinedPerson',[]):
            add(p,'person',meta=pmeta(p)); edges.append((e,p,'기존 제향인물'))
        for a in ep.get('hasAction',[]):
            ap=props(a)
            add(a,'act',atype=ap['actType'][0],result=(ap.get('hasPetitionResult') or [None])[0])
            edges.append((a,e,'사건의 일부'))
            for f in ap.get('follows',[]): edges.append((f,a,'뒤따르다'))
            for d in ap.get('isRecordedIn',[]):
                dp=props(d)
                add(d,'doc',meta=dict(날짜=(dp.get('dateLabel') or [''])[0],양력=(dp.get('gregorianDate') or [''])[0],원문=(dp.get('originalText') or [''])[0],번역문=TR.get(d,''),출전='https://db.itkc.or.kr/dir/item?itemId=BT#'+dp['translation'][0] if 'translation' in dp else ''))
                edges.append((d,a,'기록하다'))
            for p in ap.get('jointlyEnshrines',[]):
                add(p,'person',meta=pmeta(p)); edges.append((a,p,'합향'))
            items={}
            for it in ap.get('hasPetitionItem',[]):
                ip=props(it)
                for p in ip.get('petitionsForEnshrinementOf',[]): items[p]=(ip.get('hasPetitionResult') or [None])[0]
            for p in ap.get('petitionsForEnshrinementOf',[]):
                add(p,'person',meta=pmeta(p)); edges.append((a,p,'제향 청원',items.get(p) or ''))
    for n in nodes.values():
        if n['type']=='act':
            ds=[nodes[e[0]]['meta']['양력'] for e in edges if e[1]==n['id'] and e[2]=='기록하다' and nodes[e[0]]['meta']['양력']]
            n['date']=min(ds) if ds else ''
    for n in nodes.values():
        if n['type']=='event':
            ds=[nodes[e[0]]['date'] for e in edges if e[1]==n['id'] and e[2]=='사건의 일부' and nodes[e[0]].get('date')]
            n['date']=min(ds) if ds else ''
    G=dict(nodes=list(nodes.values()),edges=[dict(source=e[0],target=e[1],label=e[2],result=(e[3] if len(e)>3 else None)) for e in edges])
    json.dump(G,open(f'site/data/graphs/{S}.json','w'),ensure_ascii=False,separators=(',',':'))
    acts=[n for n in nodes.values() if n['type']=='act']
    ds=sorted(a['date'] for a in acts if a['date'])
    types=collections.Counter(a['atype'] for a in acts)
    lst.append(dict(id=S,name=nodes[S]['name'],loc=nodes[S]['meta']['소재지'],region=nodes[S]['meta']['지역'],lat=c.get('lat'),lon=c.get('lon'),approx=c.get('approx'),n=len(acts),y0=ds[0][:4] if ds else '',y1=ds[-1][:4] if ds else '',t=dict(types)))
json.dump(lst,open('site/data/seowon-list.json','w'),ensure_ascii=False,separators=(',',':'))
print(len(lst), sum(os.path.getsize('site/data/graphs/'+f) for f in os.listdir('site/data/graphs'))//1024,'KB')
print([x for x in lst if not x['lat']])
