"""Option D: zero-shot entailment. python research/nli.py MODEL DATA.json SET [count] [threads]"""
import json, subprocess, sys, time
import torch
from transformers import AutoModelForSequenceClassification, AutoTokenizer
from model import cats, score

path, data, subset = sys.argv[1:4]
count = int(sys.argv[4]) if len(sys.argv) > 4 else 10**9; torch.set_num_threads(int(sys.argv[5]) if len(sys.argv) > 5 else 4)
names = json.loads(subprocess.check_output(["node", "-e", 'import("./taxonomy.ts").then(m=>console.log(JSON.stringify(Object.fromEntries(m.taxonomy.map(t=>[t.id,[t.fr,t.en]])))))']))
H = dict(fr=dict(C="La donnée « {} » du destinataire a été exposée ou volée.", P="La donnée « {} » du destinataire a peut-être été exposée.", X="La donnée « {} » du destinataire n’a pas été exposée.", U="Le texte ne dit pas si la donnée « {} » a été exposée."),
         en=dict(C="The reader's {} was exposed or stolen.", P="The reader's {} may have been exposed.", X="The reader's {} was not exposed.", U="The text does not say whether the {} was exposed."))
tok = AutoTokenizer.from_pretrained(path); m = AutoModelForSequenceClassification.from_pretrained(path).eval()
ent = next(i for i, l in m.config.id2label.items() if l.lower().startswith("entail"))
rows = [r for r in json.load(open(data)) if r["set"] == subset][:count]; out = {}; t = time.time()
with torch.no_grad():
    for r in rows:
        out[r["key"]] = {}; l = "en" if r["lang"] == "en" else "fr"; cs = list(cats(r))
        if not cs: continue
        pairs = [(r["text"], h.format(names[c][l == "en"].lower())) for c in cs for h in H[l].values()]
        z = m(**tok([p[0] for p in pairs], [p[1] for p in pairs], truncation="only_first", max_length=384, padding=True, return_tensors="pt")).logits.softmax(-1)[:, ent].view(len(cs), 4)
        for c, v in zip(cs, z.tolist()): out[r["key"]][c] = "CPXU"[max(range(4), key=v.__getitem__)] if max(v) > 0.3 else "U"
print(path.split("/")[-1], len(rows), "notices", score(rows, out), f"{(time.time() - t) / len(rows):.2f} s/notice")
print("rules, same notices", score(rows, {r["key"]: {c: v[0] for c, v in r["rules"].items()} for r in rows}))
