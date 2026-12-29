#!/usr/bin/env python3
"""Sends the App Store link by DM to everyone who comments on our reels (Meta "private replies").

Runs on GitHub Actions (.github/workflows/dm-commenters.yml) with the same tokens as ig_direct.py. Posts no reels.
Meta allows one DM per comment, within 7 days of the comment. Each comment id is pushed to the repo BEFORE its DM
is sent, so nobody gets it twice. Only ids are stored: this repo is public.
"""
import json, os, sys, urllib.error, urllib.request
from datetime import timedelta
import ig_direct as ig

TEXT = "Hey, Thanks for the comment. Here’s the link: https://apps.apple.com/in/app/shifucut-ai-video-editor/id6845928763"
FILE, MAX_PER_RUN = "posting/ig_dms.json", 40


def send(acc, token, comment_id):
    body = json.dumps({"recipient": {"comment_id": comment_id}, "message": {"text": TEXT}}).encode()
    req = urllib.request.Request(f"{ig.API}/{acc}/messages", data=body, method="POST",
                                 headers={"Authorization": "Bearer " + token, "Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=60) as r: return json.load(r)
    except urllib.error.HTTPError as e:
        raise ig.ApiError(f"HTTP {e.code}: {e.read().decode(errors='replace')[:300]}") from None


def fresh(acc, token, me, done):
    """Unanswered comments of the last 7 days on our 50 newest posts."""
    cut = ig.now() - timedelta(days=6, hours=23)
    media = ig.call("GET", f"{ig.API}/{acc}/media", token, fields="id,comments_count", limit=50).get("data", [])
    for m in media:
        if not m.get("comments_count"): continue
        for c in ig.call("GET", f"{ig.API}/{m['id']}/comments", token, fields="id,username,timestamp", limit=50).get("data", []):
            if c["id"] in done or (c.get("username") or "").lower() == me.lower(): continue
            if ig.when(c["timestamp"].replace("+0000", "+00:00")) >= cut: yield c["id"]


def run(name, cfg):
    secret = os.environ.get(cfg["env"], "").strip()
    if not secret: print(f"{name}: no {cfg['env']} secret yet, nothing to do"); return True
    token = ig.token_for(name, secret)
    me = ig.call("GET", f"{ig.API}/me", token, fields="user_id,username"); me = (me.get("data") or [me])[0]
    if str(me.get("user_id")) != cfg["account"]:
        print(f"::error::{cfg['env']} belongs to another account. Nothing sent."); return False
    state = ig.load(FILE, {}) or {}
    s = state.setdefault(name, {"active": False, "done": [], "failed": {}})
    ids = list(dict.fromkeys(fresh(cfg["account"], token, me["username"], set(s["done"]))))[:MAX_PER_RUN]
    if not ids: print(f"{name}: no new comments"); return True
    s["done"] += ids
    ig.save(FILE, state, f"Instagram DMs: {len(ids)} comments claimed for {name}")
    sent = 0
    for n, cid in enumerate(ids):
        try: send(cfg["account"], token, cid); sent += 1
        except (ig.ApiError, urllib.error.URLError, TimeoutError) as e:
            print(f"::error::{name}: DM for comment {cid} failed: {e}"); s["failed"][cid] = str(e)[:160]
            if sent == 0 and n >= 2:  # permission or limit problem: give the rest back for a later run
                s["done"] = [i for i in s["done"] if i not in ids[n + 1:]]; break
    if sent: s["active"] = True
    ig.save(FILE, state, f"Instagram DMs: {sent} sent for {name}")
    print(f"{name}: {sent} of {len(ids)} DMs sent")
    return sent == len(ids)


if __name__ == "__main__":
    ok = []
    for n, c in ig.SERIES.items():
        try: ok.append(run(n, c))
        except (ig.ApiError, urllib.error.URLError, TimeoutError, RuntimeError) as err:
            print(f"::error::{n}: {err}"); ok.append(False)
    sys.exit(0 if all(ok) else 1)
