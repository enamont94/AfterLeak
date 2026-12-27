# The assistant sees only AfterLeak's summary, never the notice. python3 hand.py bfile out model
import json,sys,os
from concurrent.futures import ThreadPoolExecutor
from llm import ask,PLAIN
b,out,model=sys.argv[1:4]
R=[json.loads(l) for l in open(b)]
done={json.loads(l)['id'] for l in open(out)} if os.path.exists(out) else set()
def one(r):
    j,dt=ask(r['handoff'],model,PLAIN); return {'id':r['id'],'text':j['result'],'s':round(dt,1),'cost':j['total_cost_usd']}
with ThreadPoolExecutor(12) as ex,open(out,'a') as f:
    for r in ex.map(one,[r for r in R if r['id'] not in done]): f.write(json.dumps(r,ensure_ascii=False)+'\n')
