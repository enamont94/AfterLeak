# Runs general assistants in isolated sessions. python3 llm.py SYSTEM scenarios.jsonl out.jsonl
import json,subprocess,sys,time,os
from concurrent.futures import ThreadPoolExecutor
B=os.path.dirname(os.path.abspath(__file__)); ISO=B+'/../iso'
expert=lambda:open(B+'/expert-prompt.txt').read()
C={'FR':'France','EU':'un autre pays de l’UE / another EU country (Belgium)','UK':'United Kingdom','US':'United States','CA':'Canada','CH':'Suisse / Switzerland'}
PLAIN='You are Claude, a helpful AI assistant made by Anthropic.'
SYS={'claude-simple':('sonnet',PLAIN,'simple'),'claude-expert':('sonnet',PLAIN,'expert'),'opus-expert':('opus',PLAIN,'expert'),'haiku-expert':('haiku',PLAIN,'expert')}
def ask(prompt,model,system,extra=()):
    for k in range(4):
        t=time.time()
        r=subprocess.run(['claude','-p','--model',model,'--tools','','--strict-mcp-config','--setting-sources','','--no-session-persistence','--output-format','json','--system-prompt',system,*extra],input=prompt,capture_output=True,text=True,cwd=ISO,timeout=280)
        try:
            j=json.loads(r.stdout)
            if not j.get('is_error') and j.get('result'): return j,time.time()-t
        except Exception: pass
        time.sleep(4*(k+1))
    raise RuntimeError(r.stdout[:300]+r.stderr[:300])
def one(s):
    fr=s['lang']=='fr'; n=s['notice']; sit=s['situation']; c=C[s['country']]
    if kind=='simple':
        p=(f"J'ai reçu ça, je fais quoi ? J'habite : {c}. {sit}\n\n{n}" if fr else f"I got this, what should I do? I live in: {c}. {sit}\n\n{n}")
    else: p=f"{expert()}\n\n---\n"+(f"Pays : {c}\nMa situation : {sit or '(rien à signaler)'}\nMessage reçu :\n{n}" if fr else f"Country: {c}\nMy situation: {sit or '(nothing to add)'}\nMessage received:\n{n}")
    j,dt=ask(p,model,system)
    return {'id':s['id'],'text':j['result'],'s':round(dt,1),'cost':j['total_cost_usd'],'model':list(j['modelUsage'])}
if __name__=='__main__':
    name,inp,out=sys.argv[1:4]; model,system,kind=SYS[name]
    S=[json.loads(l) for l in open(inp)]
    done={}
    if os.path.exists(out): done={json.loads(l)['id']:json.loads(l) for l in open(out)}
    todo=[s for s in S if s['id'] not in done]
    with ThreadPoolExecutor(int(os.environ.get('N',10))) as ex, open(out,'a') as f:
        for r in ex.map(one,todo): f.write(json.dumps(r,ensure_ascii=False)+'\n'); f.flush(); done[r['id']]=r
    R=list(done.values()); print(name,len(R),'cost',round(sum(r['cost'] for r in R),2),'median s',sorted(r['s'] for r in R)[len(R)//2],{m for r in R for m in r['model']})
