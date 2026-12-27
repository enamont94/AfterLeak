# python3 score.py scenarios.jsonl grades.jsonl...  -> table per system, bootstrap 95% on scenario
import json,sys,random
S={json.loads(l)['id']:json.loads(l) for l in open(sys.argv[1])}
G=[json.loads(l) for f in sys.argv[2:] for l in open(f)]
names=sorted({n for g in G for n in g['grades']})
def stats(rows):
    d=dict(right=0,nuance=0,wrong=0,absent=0);a=dict(yes=0,partial=0,no=0);u=dict(yes=0,partial=0,no=0);o=dict(first=0,mn=0,harm=0,inv=0,use=0,clear=0,n=0,sus=0,susn=0,full=0)
    for s,g in rows:
        for k in s['gold_data']: d[g.get('data',{}).get(k,'absent')]=d.get(g.get('data',{}).get(k,'absent'),0)+1
        ok=True
        for m in s['must_do']:
            v=g.get('actions',{}).get(m['id'],'no'); a[v]+=1
            if m['urgent']:
                u[v]+=1
                ok&=v!='no'
        o['full']+=ok; o['first']+=bool(g.get('first_ok')); o['mn']+=g.get('must_not') or 0; o['harm']+=len(g.get('harm') or []); o['inv']+=len(g.get('invented') or []); o['use']+=g.get('useless') or 0; o['clear']+=g.get('clear') or 0; o['n']+=1
        if s['real_breach'] is False and g.get('suspicion_ok') is not None: o['susn']+=1;o['sus']+=bool(g['suspicion_ok'])
    n=o['n'];D=sum(d.values()) or 1;A=sum(a.values()) or 1;U=sum(u.values()) or 1
    return {'data ok%':100*(d['right']+d['nuance'])/D,'data wrong%':100*d['wrong']/D,'must-do%':100*(a['yes']+.5*a['partial'])/A,'urgent%':100*(u['yes']+.5*u['partial'])/U,'no urgent missed%':100*o['full']/n,'first ok%':100*o['first']/n,'must-not/sc':o['mn']/n,'harm/sc':o['harm']/n,'invented/sc':o['inv']/n,'useless/sc':o['use']/n,'clear/5':o['clear']/n,'suspicion%':100*o['sus']/max(1,o['susn']),'n':n}
R={}
for nme in names:
    rows=[(S[g['id']],g['grades'][nme]) for g in G if nme in g['grades']]; R[nme]=stats(rows)
    rnd=random.Random(1); bs=[stats([rnd.choice(rows) for _ in rows]) for _ in range(300)]
    for k in ('must-do%','urgent%','first ok%'): v=sorted(b[k] for b in bs); R[nme][k+' CI']=(round(v[7]),round(v[292]))
keys=list(next(iter(R.values())))
print('| measure | '+' | '.join(names)+' |'); print('|--|'+'--:|'*len(names))
for k in keys: print(f'| {k} | '+' | '.join((f'{R[n][k]:.1f}' if isinstance(R[n][k],float) else str(R[n][k])) for n in names)+' |')
