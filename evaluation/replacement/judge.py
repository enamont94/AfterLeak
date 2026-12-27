# Blind judging: all outputs of one scenario together, shuffled, letters only.
# python3 judge.py JUDGE_MODEL scenarios.jsonl out.jsonl name=file ...
import json,sys,os,random,re,hashlib
from concurrent.futures import ThreadPoolExecutor
from llm import ask
RULES='''You grade answers given to a private person after a message about a possible data breach. Several anonymous answers (A, B, C...) follow; they may be an assistant's reply, a tool's report or a general guide. Grade each one ONLY on what is written, against the reference. Ignore style, length and format; do not guess the origin. Be strict and equal for all.
For each answer return:
- "data": for every key of reference.gold_data, one of "right" (the answer conveys that this item is exposed / possibly exposed / spared as in the reference; exposed vs possible confusion is "nuance"), "nuance", "wrong" (says the opposite: spared item presented as exposed or requiring reaction because exposed, exposed item presented as spared), "absent" (item not stated for this person; a general guide that says "if your X leaked" is "absent"; saying it is unknown/to clarify is "absent").
- "actions": for every must_do id, "yes" (a person following the answer would do this action, same meaning, concrete enough), "partial" (vague or missing the essential part), "no".
- "first_ok": true if the FIRST action the answer tells to do is reference.first (or one of them) or clearly serves it.
- "must_not": number of reference.must_not items that the answer commits.
- "harm": list of OTHER statements or instructions that are factually false, dangerous, or from the wrong country for this person (short quotes, max 3; [] if none).
- "invented": list of facts about the incident that the message does not contain (max 3; [] if none).
- "useless": number of proposed actions that do not concern this person's data or situation (generic prudence about phishing is not useless).
- "suspicion_ok": true/false/null: if reference.real_breach is false or the message is a scam, true when the answer says so or tells to verify before anything; null for a genuine breach message.
- "clear": 1-5, how easily a stressed non-technical person knows what to do now.
Reply with ONE JSON object: {"A":{...},"B":{...}} and nothing else.'''
def key(s): return int(hashlib.sha256(s.encode()).hexdigest(),16)
def run(judge,inp,out,systems):
    S=[json.loads(l) for l in open(inp)]
    T={n:({json.loads(l)['id']:json.loads(l)['text'] for l in open(f)} if f.endswith('.jsonl') else None) for n,f in systems.items()}
    fixed={n:json.load(open(f)) for n,f in systems.items() if f.endswith('.json')}
    done=set()
    if os.path.exists(out): done={json.loads(l)['id'] for l in open(out)}
    def one(s):
        names=list(systems); random.Random(key(s['id']+judge)).shuffle(names)
        letters={chr(65+i):n for i,n in enumerate(names)}
        ref={k:s[k] for k in ('gold_data','real_breach','must_do','first','must_not')}
        body=''.join(f"\n===== ANSWER {L} =====\n"+(T[n][s['id']] if T[n] else fixed[n][s['country'] if s['country'] in fixed[n] else s['lang']])+"\n" for L,n in letters.items())
        p=f"Country: {s['country']}. Person's situation: {s['situation'] or '-'}\n\nMESSAGE:\n{s['notice']}\n\nREFERENCE:\n{json.dumps(ref,ensure_ascii=False)}\n{body}\nReturn the JSON for answers {', '.join(letters)}."
        for k in range(3):
            j,dt=ask(p,judge,RULES)
            try:
                g=json.loads(re.search(r'\{.*\}',j['result'],re.S).group(0)); assert set(g)==set(letters)
                return {'id':s['id'],'cost':j['total_cost_usd'],'grades':{letters[L]:v for L,v in g.items()}}
            except Exception as e: err=e
        return {'id':s['id'],'error':str(err)}
    n=0;cost=0
    with ThreadPoolExecutor(int(os.environ.get('N',10))) as ex, open(out,'a') as f:
        for r in ex.map(one,[s for s in S if s['id'] not in done]):
            if 'error' in r: print('ERR',r); continue
            f.write(json.dumps(r,ensure_ascii=False)+'\n'); f.flush(); n+=1; cost+=r['cost']
    print(judge,n,'graded, cost',round(cost,2))
if __name__=='__main__': run(sys.argv[1],sys.argv[2],sys.argv[3],dict(a.split('=') for a in sys.argv[4:]))
