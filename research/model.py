"""Local status classifier: one encoder pass per notice, one answer per category."""
import json
import torch, torch.nn as nn
from transformers import AutoModel, AutoTokenizer

STATUS = "CPXUD-"  # "-" means that the words found are not a data item
WINDOW, OVERLAP = 384, 64


class Reader(nn.Module):
    def __init__(self, encoder, hidden):
        super().__init__()
        self.encoder = encoder
        self.attend = nn.Linear(hidden, 1)
        self.head = nn.Sequential(nn.Dropout(0.1), nn.Linear(hidden * 2, hidden), nn.GELU(), nn.Dropout(0.1), nn.Linear(hidden, len(STATUS)))

    def pool(self, h, member):
        """h: tokens of one notice (windows flattened). member: categories x tokens, 1 where named."""
        weight = self.attend(h).squeeze(-1).unsqueeze(0).masked_fill(member == 0, -1e4).softmax(-1)
        top = h.unsqueeze(0).masked_fill(member.unsqueeze(-1) == 0, -1e4).max(1).values
        return self.head(torch.cat([weight @ h, top], -1))

    def forward(self, input_ids, attention_mask, member):
        """One notice: windows x tokens, categories x (windows * tokens)."""
        h = self.encoder(input_ids=input_ids, attention_mask=attention_mask).last_hidden_state
        return self.pool(h.reshape(-1, h.shape[-1]), member)

    def batch(self, ids, mask, notices):
        h = self.encoder(input_ids=ids, attention_mask=mask).last_hidden_state
        return torch.cat([self.pool(h[a:b].reshape(-1, h.shape[-1]), m) for a, b, m in notices])


def load(path, layers=None):
    tok = AutoTokenizer.from_pretrained(path)
    enc = AutoModel.from_pretrained(path)
    if layers:
        n = len(enc.encoder.layer)
        keep = [round(i * (n - 1) / (layers - 1)) for i in range(layers)]
        enc.encoder.layer = nn.ModuleList([enc.encoder.layer[i] for i in keep])
        enc.config.num_hidden_layers = layers
    return tok, Reader(enc, enc.config.hidden_size)


def cats(row):
    out = {}
    for s in row["spans"]:
        out.setdefault(s["id"], []).append((s["start"], s["end"]))
    return out


def windows(text, tok):
    """Token ids and character positions, cut into overlapping windows with <s> and </s>."""
    e = tok(text, add_special_tokens=False, return_offsets_mapping=True)
    ids, off = e["input_ids"], e["offset_mapping"]; size = WINDOW - 2; out = []; i = 0
    while True:
        out.append(([0] + ids[i:i + size] + [2], [(0, 0)] + off[i:i + size] + [(0, 0)]))
        if i + size >= len(ids): return out
        i += size - OVERLAP


def collate(rows, tok):
    parts = []
    for r in rows:  # A window that names nothing cannot change the answer.
        at = [(s["start"], s["end"]) for s in r["spans"]]
        w = windows(r["text"], tok)
        parts.append([x for x in w if any(b > a and a < e and b > s for a, b in x[1] for s, e in at)] or w[:1])
    width = max(len(w[0]) for p in parts for w in p); ids, mask, notices, gold, keys = [], [], [], [], []
    for r, p in zip(rows, parts):
        a = len(ids); offs = []
        for w, o in p:
            pad = width - len(w); ids.append(w + [1] * pad); mask.append([1] * len(w) + [0] * pad); offs += o + [(0, 0)] * pad
        member = []
        for c, sp in cats(r).items():
            m = [1.0 if y > x and any(x < e and y > s for s, e in sp) else 0.0 for x, y in offs]
            if any(m):
                member.append(m); keys.append((r["key"], c)); gold.append(STATUS.index(r["gold"].get(c, "-")))
        if member: notices.append((a, len(ids), torch.tensor(member)))
    if not notices: return None
    return (torch.tensor(ids), torch.tensor(mask), notices), torch.tensor(gold), keys


def predict(model, tok, rows, bs=16):
    model.eval(); out = {r["key"]: {} for r in rows}
    order = sorted(rows, key=lambda r: len(r["text"]))
    with torch.no_grad():
        for i in range(0, len(order), bs):
            b = collate(order[i:i + bs], tok)
            if b:
                for (k, c), p in zip(b[2], model.batch(*b[0]).softmax(-1).tolist()):
                    out[k][c] = p
    return out


def best(probabilities):
    return {k: {c: STATUS[max(range(6), key=q.__getitem__)] for c, q in v.items()} for k, v in probabilities.items()}


def score(rows, answers):
    """answers: key -> {category: status}. Returns the headline numbers."""
    tp = fp = fn = miss = 0
    for r in rows:
        a = {k: v for k, v in answers[r["key"]].items() if v != "-"}
        for c, s in r["gold"].items():
            if a.get(c) == s: tp += 1
            else: fn += 1
            if s in "CP" and a.get(c) == "X": miss += 1
        fp += sum(r["gold"].get(c) != s for c, s in a.items())
    return dict(f1=round(200 * tp / (2 * tp + fp + fn), 2), p=round(100 * tp / (tp + fp), 2), r=round(100 * tp / (tp + fn), 2), false_excl=miss)
