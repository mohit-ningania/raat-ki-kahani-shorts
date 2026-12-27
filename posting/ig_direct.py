#!/usr/bin/env python3
"""Posts due Instagram reels through Meta's official Instagram API (graph.instagram.com).

Runs on GitHub Actions every 15 minutes (.github/workflows/post-instagram.yml). Needs no Claude session,
no Windsor.ai and no approval. Only the standard library, git and openssl are used.

Secrets: IG_TOKEN_HINGLISH (@socialshifuu) and IG_TOKEN_ENGLISH (@storybyshifu).
Tokens last 60 days; they are renewed every 20 days and the renewed token is kept in posting/ig_tokens.json,
encrypted with the original secret, so nobody has to renew anything.

Duplicate safety: the container id is pushed to the repo BEFORE publishing. A container can only be published
once, so after a crash or timeout the next run asks Meta what happened instead of posting again.

Usage: ig_direct.py [--check]   (--check tests the tokens and posts nothing)
"""
import hashlib, json, os, subprocess, sys, time, urllib.error, urllib.parse, urllib.request
from datetime import datetime, timedelta, timezone

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
API = os.environ.get("IG_API", "https://graph.instagram.com/v27.0")
REFRESH = os.environ.get("IG_REFRESH", "https://graph.instagram.com/refresh_access_token")
POLL = float(os.environ.get("IG_POLL_SECONDS", "20"))
APP = "https://apps.apple.com/us/app/shifucut-ai-video-editor/id6845928763"
SERIES = {
    "hinglish": dict(env="IG_TOKEN_HINGLISH", account="17841469243232191", file="schedule.json",
                     comment="📲 ShifuCut App Store pe download karo (iPhone): " + APP),
    "english": dict(env="IG_TOKEN_ENGLISH", account="17841480890927520", file="schedule_en.json",
                    comment="📲 Download ShifuCut on the App Store (iPhone): " + APP),
}
MODE, TOKENS = "posting/ig_mode.json", "posting/ig_tokens.json"


class ApiError(Exception):
    pass


def now(): return datetime.now(timezone.utc)
def iso(t): return t.strftime("%Y-%m-%dT%H:%M:%SZ")
def when(s): return datetime.fromisoformat(s.replace("Z", "+00:00"))
def path(p): return os.path.join(ROOT, p)


def load(p, default=None):
    if not os.path.exists(path(p)): return default
    with open(path(p), encoding="utf-8") as f: return json.load(f)


def store(p, data):
    with open(path(p), "w", encoding="utf-8") as f:
        f.write(json.dumps(data, ensure_ascii=False, indent=2) + "\n")


def git(*a, check=True): return subprocess.run(["git", "-C", ROOT, *a], check=check, capture_output=True, text=True)


def save(p, data, msg):
    """Write, commit and push. Raises if the push does not land, so nothing is published unrecorded."""
    store(p, data)
    git("add", p); git("commit", "-m", msg)
    for i in range(4):
        if git("push", check=False).returncode == 0: return
        if git("pull", "--rebase", check=False).returncode != 0:
            git("rebase", "--abort", check=False); break
        time.sleep(2 ** i)
    raise RuntimeError("could not push the posting record; stopped before going further")


def call(method, url, token, **params):
    data = urllib.parse.urlencode(params)
    if method == "GET" and data: url, data = url + "?" + data, None
    req = urllib.request.Request(url, method=method, data=data.encode() if data else None,
                                 headers={"Authorization": "Bearer " + token})
    try:
        with urllib.request.urlopen(req, timeout=90) as r: return json.load(r)
    except urllib.error.HTTPError as e:
        raise ApiError(f"HTTP {e.code}: {e.read().decode(errors='replace')[:400]}") from None


def crypt(text, key, decrypt=False):
    cmd = ["openssl", "enc", "-aes-256-cbc", "-pbkdf2", "-iter", "600000", "-a", "-A", "-pass", "env:IG_KEY"]
    r = subprocess.run(cmd + (["-d"] if decrypt else ["-salt"]), input=text, capture_output=True, text=True,
                       env={**os.environ, "IG_KEY": key})
    return r.stdout.strip() if r.returncode == 0 else None


def token_for(name, secret):
    """Current token for a series, renewed when older than 20 days."""
    state = load(TOKENS, {}) or {}
    s = state.get(name) or {}
    mark = hashlib.sha256(secret.encode()).hexdigest()[:12]
    tok = (crypt(s["token"], secret, True) if s.get("token") else secret) if s.get("secret") == mark else None
    if not tok:  # first run, or the user saved a new secret
        s = {"since": iso(now()), "secret": mark}; tok = secret
        state[name] = s; save(TOKENS, state, f"Instagram auto-poster: {name} token registered")
    if now() - when(s["since"]) > timedelta(days=20):
        try:
            url = REFRESH + "?" + urllib.parse.urlencode({"grant_type": "ig_refresh_token", "access_token": tok})
            with urllib.request.urlopen(url, timeout=60) as r: new = json.load(r)["access_token"]
            print(f"::add-mask::{new}")
            state[name] = {"since": iso(now()), "secret": mark, "token": crypt(new, secret)}
            save(TOKENS, state, f"Instagram auto-poster: {name} token renewed"); tok = new
        except (urllib.error.URLError, KeyError, ValueError) as e:
            print(f"::warning::{name}: token renewal failed ({type(e).__name__}); trying again next run")
    return tok


def reachable(url):
    try:
        with urllib.request.urlopen(urllib.request.Request(url, method="HEAD"), timeout=30): return True
    except (urllib.error.URLError, TimeoutError): return False


def recent(acc, token):
    return call("GET", f"{API}/{acc}/media", token, fields="id,caption,timestamp,permalink", limit=30).get("data", [])


def same(a, b): return " ".join((a or "").split())[:180] == " ".join((b or "").split())[:180]


def find(e, acc, token):
    return next((m for m in recent(acc, token) if same(m.get("caption"), e["caption"])), None)


def status(cid, token): return call("GET", f"{API}/{cid}", token, fields="status_code,status")


def post(e, items, cfg, token):
    acc, p, label = cfg["account"], "posting/" + cfg["file"], f"{e['keyword']} {e['slug']}"

    def done(media_id, at=None):
        e.update(instagram_media_id=str(media_id), posted_at_utc=at or iso(now()), instagram_status="posted", posted_by="github")
        save(p, items, f"Posted to Instagram: {label}")
        print(f"posted {label}: {media_id}")

    live = find(e, acc, token)
    if live: return done(live["id"], iso(when(live["timestamp"].replace("+0000", "+00:00"))))
    cid = e.get("ig_container_id")
    if cid:
        st = status(cid, token).get("status_code")
        if st == "PUBLISHED":
            print(f"::warning::{label}: published, but not in the media list yet; checking again next run"); return
        if st in ("ERROR", "EXPIRED"): cid = None
    if not cid:
        if e.get("ig_attempts", 0) >= 3:
            e["instagram_status"] = "failed"; save(p, items, f"Instagram gave up after 3 tries: {label}")
            raise ApiError("failed 3 times; skipped from now on")
        cid = call("POST", f"{API}/{acc}/media", token, media_type="REELS", video_url=e["video_url"],
                   caption=e["caption"], share_to_feed="true")["id"]
        e.update(ig_container_id=cid, ig_attempts=e.get("ig_attempts", 0) + 1)
        save(p, items, f"Instagram upload started: {label}")
    for _ in range(30):
        st = status(cid, token)
        if st.get("status_code") == "FINISHED": break
        if st.get("status_code") in ("ERROR", "EXPIRED"): raise ApiError(f"{label}: upload {st}")
        time.sleep(POLL)
    else:
        print(f"{label}: still processing, continuing next run"); return
    done(call("POST", f"{API}/{acc}/media_publish", token, creation_id=cid)["id"])


def comment(e, items, cfg, token):
    r = call("POST", f"{API}/{e['instagram_media_id']}/comments", token, message=cfg["comment"])
    e["ig_link_comment_id"] = str(r["id"])
    save("posting/" + cfg["file"], items, f"Link comment added: {e['keyword']} {e['slug']}")


def run(name, cfg, check):
    secret = os.environ.get(cfg["env"], "").strip()
    if not secret: print(f"{name}: no {cfg['env']} secret yet, nothing to do"); return True
    token = token_for(name, secret)
    me = call("GET", f"{API}/me", token, fields="user_id,username")
    me = (me.get("data") or [me])[0]
    if str(me.get("user_id")) != cfg["account"]:
        print(f"::error::{cfg['env']} belongs to @{me.get('username')}, not the {name} account. Nothing posted."); return False
    print(f"{name}: connected as @{me['username']}")
    if check: return True
    mode = load(MODE, {}) or {}
    if (mode.get(name) or {}).get("poster") != "github":
        # Take over from now on; anything already due stays with the old route, so nothing goes out twice.
        mode[name] = {"poster": "github", "since": iso(now())}
        save(MODE, mode, f"Instagram auto-poster is now active for {name}")
    since, items, ok, posted = when(mode[name]["since"]), load("posting/" + cfg["file"]), True, False
    for e in sorted(items, key=lambda x: x["post_at_utc"]):
        due = when(e["post_at_utc"])
        if due < since or due > now(): continue
        try:
            if not e.get("instagram_media_id") and not posted and e.get("instagram_status") != "failed":  # one reel per run
                if not reachable(e["video_url"]):
                    print(f"::warning::{e['slug']}: video is not in the repo yet; trying again next run"); continue
                posted = True; post(e, items, cfg, token)
            if e.get("instagram_media_id") and not e.get("ig_link_comment_id") and now() - due < timedelta(days=3):
                comment(e, items, cfg, token)
        except (ApiError, urllib.error.URLError, TimeoutError) as err:
            print(f"::error::{e['keyword']} {e['slug']}: {err}"); ok = False
    return ok


if __name__ == "__main__":
    results = []
    for n, c in SERIES.items():
        try: results.append(run(n, c, "--check" in sys.argv))
        except (ApiError, urllib.error.URLError, TimeoutError, RuntimeError) as err:
            print(f"::error::{n}: {err}"); results.append(False)
    sys.exit(0 if all(results) else 1)
