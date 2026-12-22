"""python research/train.py DATA.json OUT --base DIR --train a,b --test c [--layers N]"""
import argparse, json, math, random, time
import torch
from model import *

p = argparse.ArgumentParser()
p.add_argument("data"); p.add_argument("out"); p.add_argument("--base"); p.add_argument("--train"); p.add_argument("--test", default="")
p.add_argument("--layers", type=int); p.add_argument("--epochs", type=int, default=8); p.add_argument("--lr", type=float, default=5e-5)
p.add_argument("--seed", type=int, default=1); p.add_argument("--swap", type=float, default=0.3); p.add_argument("--threads", type=int, default=4); p.add_argument("--twice", default="", help="sets shown twice per pass"); p.add_argument("--init", help="weights to continue from")
a = p.parse_args()
torch.set_num_threads(a.threads); torch.manual_seed(a.seed); random.seed(a.seed)
rows = json.load(open(a.data))
train = [r for r in rows if r["set"] in a.train.split(",") and r["spans"]]
train += [r for r in train if r["set"] in a.twice.split(",")]
test = [r for r in rows if r["set"] in a.test.split(",")]
tok, model = load(a.base, a.layers)
if a.init: model.load_state_dict(torch.load(a.init))
words = {}
for r in train:
    for s in r["spans"]:
        words.setdefault(r["lang"], {}).setdefault(s["id"], []).append(r["text"][s["start"]:s["end"]])


def swap(r):
    """Replace category names by others, so that the model reads the sentence, not the noun."""
    pool = words[r["lang"]]; have = set(cats(r)); free = [c for c in pool if c not in have]
    random.shuffle(free); to = {c: free.pop() for c in have if free and random.random() < 0.5}
    text, out, last = "", [], 0
    for s in r["spans"]:
        text += r["text"][last:s["start"]]
        w = random.choice(pool[to[s["id"]]]) if s["id"] in to else r["text"][s["start"]:s["end"]]
        out.append(dict(id=to.get(s["id"], s["id"]), start=len(text), end=len(text) + len(w))); text += w; last = s["end"]
    return {**r, "text": text + r["text"][last:], "spans": out, "gold": {to.get(c, c): s for c, s in r["gold"].items()}}


head = [q for n, q in model.named_parameters() if n.startswith(("head", "attend"))]; body = [q for n, q in model.named_parameters() if not n.startswith(("head", "attend"))]
opt = torch.optim.AdamW([dict(params=body, lr=a.lr), dict(params=head, lr=a.lr * 10)], weight_decay=0.01)
bs = 8; total = a.epochs * math.ceil(len(train) / bs)
sched = torch.optim.lr_scheduler.LambdaLR(opt, lambda s: min((s + 1) / (0.1 * total), max(0.02, (total - s) / (0.9 * total))))
loss = torch.nn.CrossEntropyLoss(label_smoothing=0.05); t = time.time()
for e in range(a.epochs):
    model.train(); random.shuffle(train)
    data = [swap(r) if random.random() < a.swap else r for r in train]
    blocks = [sorted(data[i:i + bs * 12], key=lambda r: len(r["text"])) for i in range(0, len(data), bs * 12)]
    batches = [b[j:j + bs] for b in blocks for j in range(0, len(b), bs)]; random.shuffle(batches); tot = 0
    for b in batches:
        # Long letters: same step, computed in pieces that fit in memory.
        size = 8 if max(len(r["text"]) for r in b) < 1500 else 1
        parts = [c for i in range(0, len(b), size) if (c := collate(b[i:i + size], tok))]; n = sum(len(c[1]) for c in parts)
        for c in parts:
            l = loss(model.batch(*c[0]), c[1]) * len(c[1]) / n; l.backward(); tot += l.item()
        torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0); opt.step(); sched.step(); opt.zero_grad()
    line = f"epoch {e + 1} loss {tot / len(batches):.3f} {time.time() - t:.0f}s"
    if test and (e % 2 == 1 or e + 1 == a.epochs):
        pr = predict(model, tok, test)
        for s in a.test.split(","):
            line += f" | {s} {score([r for r in test if r['set'] == s], best(pr))}"
    print(line, flush=True)
torch.save(model.state_dict(), a.out + ".pt")
if test: json.dump(pr, open(a.out + ".json", "w"))
