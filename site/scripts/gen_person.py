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
P=lambda n: PR.get(n,{})
lab=lambda n:(P(n).get('label') or [n])[0]
one=lambda n,k:(P(n).get(k) or [''])[0]
def docmeta(d):
    dp=P(d); return dict(날짜=one(d,'dateLabel'),양력=one(d,'gregorianDate'),원문=one(d,'originalText'),번역문=TR.get(d,''),출전='https://db.itkc.or.kr/dir/item?itemId=BT#'+dp['translation'][0] if 'translation' in dp else '')
evSw={}
for e,pp in PR.items():
    if 'Event' in pp.get('type',[]) and pp.get('concernsSeowon'): evSw[e]=pp['concernsSeowon'][0]
people=collections.defaultdict(lambda: {'acts':[], 'exist':set()})
for e,sw in evSw.items():
    ep=P(e)
    for p in ep.get('hasExistingEnshrinedPerson',[]): people[p]['exist'].add(sw)
    for a in ep.get('hasAction',[]):
        ap=P(a)
        items={}
        for it in ap.get('hasPetitionItem',[]):
            ip=P(it)
            for p in ip.get('petitionsForEnshrinementOf',[]): items[p]=(ip.get('hasPetitionResult') or [''])[0]
        date=min([one(d,'gregorianDate') for d in ap.get('isRecordedIn',[]) if one(d,'gregorianDate')] or [''])
        base=dict(id=a,atype=ap['actType'][0],date=date,seowon=sw,ev=e,docs=ap.get('isRecordedIn',[]))
        for p in ap.get('petitionsForEnshrinementOf',[]):
            people[p]['acts'].append(dict(base,res=items.get(p) or (ap.get('hasPetitionResult') or [''])[0],role='peti'))
        for p in ap.get('jointlyEnshrines',[]):
            people[p]['acts'].append(dict(base,res=(ap.get('hasPetitionResult') or [''])[0],role='joint'))
os.makedirs('site/data/people',exist_ok=True)
idx=[]
for p,v in people.items():
    acts=sorted(v['acts'],key=lambda a:a['date'])
    sws=[]
    for sw in dict.fromkeys([a['seowon'] for a in acts]+sorted(v['exist'])):
        c=CM.get(sw,{})
        sws.append(dict(id=sw,name=c.get('title') or lab(sw),loc=one(sw,'locationLabel'),region=lab(one(sw,'hasRegion')) if one(sw,'hasRegion') else '',lat=c.get('lat'),lon=c.get('lon'),백과=one(sw,'externalURL'),exist=sw in v['exist']))
    docs={d:docmeta(d) for a in acts for d in a['docs']}
    pp=P(p)
    out=dict(person=dict(id=p,label=lab(p),meta=dict(한자=one(p,'hanjaName'),생몰=one(p,'lifeSpan'),백과=one(p,'externalURL'))),seowons=sws,acts=acts,docs=docs)
    json.dump(out,open(f'site/data/people/{p}.json','w'),ensure_ascii=False,separators=(',',':'))
    idx.append(dict(id=p,name=lab(p),n=len(acts),s=len(sws)))
json.dump(sorted(idx,key=lambda x:x['name']),open('site/data/person-list.json','w'),ensure_ascii=False,separators=(',',':'))
print(len(idx), sorted(idx,key=lambda x:-x['s'])[:5])
