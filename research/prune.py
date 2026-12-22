"""python research/prune.py BASE OUT DATA.json...: keep only French and English word pieces."""
import json, sys, torch
from transformers import AutoModel, AutoTokenizer
from wordfreq import top_n_list

base, out, *data = sys.argv[1:]
tok = AutoTokenizer.from_pretrained(base); model = AutoModel.from_pretrained(base)
words = [w for l in ("fr", "en") for w in top_n_list(l, 60000)]
texts = words + [w.capitalize() for w in words] + [w.upper() for w in words[:20000] + words[60000:80000]]
texts += [r["text"] for f in data for r in json.load(open(f))]
used = {i for e in tok(texts)["input_ids"] for i in e}
used |= {i for p, i in tok.get_vocab().items() if len(p.replace("▁", "")) <= 1 and all(ord(c) < 0x250 or 0x2000 <= ord(c) < 0x2200 or c == "▁" for c in p)}
used |= set(tok.all_special_ids)
spec = json.loads(tok.backend_tokenizer.to_str()); vocab = spec["model"]["vocab"]
keep = sorted(used); new = {o: n for n, o in enumerate(keep)}
assert [new[i] for i in range(4)] == [0, 1, 2, 3]
spec["model"]["vocab"] = [vocab[i] if i < len(vocab) else ["<mask>", 0.0] for i in keep]
for t in spec["added_tokens"]: t["id"] = new[t["id"]]
if "special_tokens" in (spec.get("post_processor") or {}):
    for v in spec["post_processor"]["special_tokens"].values(): v["ids"] = [new[i] for i in v["ids"]]
e = model.embeddings.word_embeddings
small = torch.nn.Embedding(len(keep), e.embedding_dim, padding_idx=1); small.weight.data = e.weight.data[keep].clone()
model.embeddings.word_embeddings = small; model.config.vocab_size = len(keep)
model.save_pretrained(out); tok.save_pretrained(out); json.dump(spec, open(out + "/tokenizer.json", "w"), ensure_ascii=False)
t2 = AutoTokenizer.from_pretrained(out)
s = "Votre numéro de sécurité sociale n’a pas été exposé. Your password wasn't stolen."
a, b = tok(s)["input_ids"], t2(s)["input_ids"]
assert [new[i] for i in a] == b, (a, b)
print(len(keep), "pieces kept of", tok.vocab_size)
