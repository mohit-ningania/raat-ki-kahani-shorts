"""Decides what is due. Posts nothing itself. Prints JSON; "actions": [] means stop.
  due.py                    what to do now
  due.py seen ID...         remember comment ids as answered (claim BEFORE replying)
  due.py unseen ID...       which of these comment ids are not answered yet
  due.py comments-done      comment check finished
--now ISO and --no-pull are for testing."""
import json,os,subprocess,sys
from datetime import datetime,timedelta,timezone
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LOCAL=os.path.join(R,'posting','local'); os.makedirs(LOCAL,exist_ok=True); STATE=os.path.join(LOCAL,'state.json')
APP='https://apps.apple.com/us/app/shifucut-ai-video-editor/id6845928763'
ACC={'hi':dict(file='schedule.json',ig='17841469243232191',yt='146370',rec='',comment='📲 ShifuCut App Store pe download karo (iPhone): '+APP),
     'en':dict(file='schedule_en.json',ig='17841480890927520',yt='177625',rec='en ',comment='📲 Download ShifuCut on the App Store (iPhone): '+APP)}
FIRST=[('en','en-wrapped'),('hi','ikattis-december'),('en','en-day-one')]
SETTLE=timedelta(hours=4)   # a timed-out post once went live 3h40m later
def when(s): return datetime.fromisoformat(s.replace('Z','+00:00'))
def iso(t): return t.strftime('%Y-%m-%dT%H:%M:%SZ')
def state():
    try: return json.load(open(STATE))
    except FileNotFoundError: return {}
def save(s): json.dump(s,open(STATE,'w'))
def url_ok(u): return subprocess.run(['curl','-sIL','-m','30','-o','/dev/null','-w','%{http_code}',u],capture_output=True,text=True).stdout=='200'

def yt_next(data,now):
    """The next (series, index) in the YouTube order, or None."""
    def ready(s,i): e=data[s][i]; return e.get('instagram_media_id') and not e.get('youtube_id')
    pos={(s,e.get('slug')):i for s in data for i,e in enumerate(data[s])}
    ist=(now+timedelta(hours=5,minutes=30)).date().isoformat()
    first=FIRST if ist!='2026-12-31' else [FIRST[1]]
    for s,slug in first:
        i=pos[(s,slug)]
        if ready(s,i): return s,i
    if ist<'2027-01-02': return None
    ups=[(e['youtube_uploaded_at'],s) for s in data for e in data[s] if e.get('youtube_uploaded_at') and (s,e.get('slug')) not in FIRST and e['youtube_uploaded_at']>='2027-01-02']
    want='en' if ups and max(ups)[1]=='hi' else 'hi'
    for s in (want,'en' if want=='hi' else 'hi'):
        for i in range(len(data[s])):
            if ready(s,i): return s,i

def plan(data,now,st,check=url_ok):
    out=[]; notes=[]
    for s,a in ACC.items():
        es=data[s]; base=dict(series=s,account=a['ig'])
        for i,e in enumerate(es):
            if e.get('instagram_media_id') and not e.get('ig_link_comment_id') and (e.get('posted_at_utc') or '')>='2026-12-29T12':
                out.append(dict(do='instagram_comment',**base,index=i,media_id=e['instagram_media_id'],message=a['comment'],record=f"python3 posting/rec.py {a['rec']}{i} ig_link_comment_id=ID"))
        due=sorted((when(e['post_at_utc']),i) for i,e in enumerate(es) if not e.get('instagram_media_id') and when(e['post_at_utc'])<=now)
        last=max((when(e['posted_at_utc']) for e in es if e.get('posted_at_utc') and e.get('instagram_media_id')),default=None)
        tried=[(t,i) for t,i in due if es[i].get('ig_attempt_at')]
        if tried:
            i=tried[0][1]; e=es[i]; old=now-when(e['ig_attempt_at'])>=SETTLE
            out.append(dict(do='instagram_verify',**base,index=i,slug=e.get('slug'),attempted=e['ig_attempt_at'],caption_start=e['caption'][:80],may_retry_if_absent=old,
                record_if_found=f"python3 posting/rec.py {a['rec']}{i} instagram_media_id=ID posted_at_utc=REAL_TIME",
                clear_if_absent=f"python3 posting/rec.py {a['rec']}{i} ig_attempt_at=NULL" if old else None)); continue
        for _,i in due:
            e=es[i]
            if last and now-last<timedelta(hours=3): notes.append(f"{e.get('slug')}: waiting, 3 h gap after the last reel on this account"); break
            if not check(e['video_url']): notes.append(f"TELL USER: {e.get('slug')} skipped, video_url is not HTTP 200"); continue
            out.append(dict(do='instagram_post',**base,index=i,slug=e.get('slug'),claim=f"python3 posting/rec.py {a['rec']}{i} ig_attempt_at=NOW",
                video_url=e['video_url'],caption=e['caption'],share_to_feed=True,
                record=f"python3 posting/rec.py {a['rec']}{i} instagram_media_id=ID posted_at_utc=NOW",
                then_comment=a['comment'],record_comment=f"python3 posting/rec.py {a['rec']}{i} ig_link_comment_id=ID")); break
    # YouTube: one upload per day in total, 13:53 IST to midnight IST (21:00 on Dec 31)
    allv=[(s,i,e) for s in data for i,e in enumerate(data[s])]
    tried=[x for x in allv if x[2].get('yt_attempt_at') and not x[2].get('youtube_id')]
    day=now.replace(hour=8,minute=0,second=0,microsecond=0); start=now.replace(hour=8,minute=23,second=0,microsecond=0)
    if day.date().isoformat()=='2026-12-31': start=start.replace(hour=15,minute=30)
    done=any(when(e['youtube_uploaded_at'])>=day for _,_,e in allv if e.get('youtube_uploaded_at'))
    if tried:
        s,i,e=tried[0]; a=ACC[s]; old=now-when(e['yt_attempt_at'])>=SETTLE
        out.append(dict(do='youtube_verify',series=s,account=a['yt'],index=i,slug=e.get('slug'),title=e['title'],attempted=e['yt_attempt_at'],may_retry_if_absent=old,
            record_if_found=f"python3 posting/rec.py {a['rec']}{i} youtube_id=ID youtube_status=public youtube_uploaded_at={e['yt_attempt_at']}",
            clear_if_absent=f"python3 posting/rec.py {a['rec']}{i} yt_attempt_at=NULL" if old else None))
    elif start<=now<now.replace(hour=18,minute=30,second=0,microsecond=0) and not done:
        n=yt_next(data,now)
        if n:
            s,i=n; e=data[s][i]; a=ACC[s]
            if check(e['video_url']):
                out.append(dict(do='youtube_upload',series=s,account=a['yt'],index=i,slug=e.get('slug'),claim=f"python3 posting/rec.py {a['rec']}{i} yt_attempt_at=NOW",
                    video_url=e['video_url'],title=e['title'],tags=e['tags'],description='Download ShifuCut on the App Store (iPhone): '+APP+'\n\n'+e['caption'],
                    made_for_kids=False,category_id='22',privacy_status='public',
                    record=f"python3 posting/rec.py {a['rec']}{i} youtube_id=ID youtube_status=public youtube_uploaded_at=NOW"))
            else: notes.append(f"TELL USER: YouTube {e.get('slug')} skipped, video_url is not HTTP 200")
    if not st.get('comments_at') or now-when(st['comments_at'])>=timedelta(minutes=55): out.append(dict(do='answer_comments'))
    return dict(now_utc=iso(now),actions=out,notes=notes)

def main():
    a=sys.argv[1:]; st=state(); now=datetime.now(timezone.utc)
    if a and a[0]=='seen': st['seen']=sorted(set(st.get('seen',[]))|set(a[1:])); return save(st)
    if a and a[0]=='unseen': return print('\n'.join(x for x in a[1:] if x not in st.get('seen',[])))
    if a and a[0]=='comments-done': st['comments_at']=iso(now); return save(st)
    if '--now' in a: now=when(a[a.index('--now')+1])
    if '--no-pull' not in a: subprocess.run(['git','-C',R,'pull','-q','--rebase','--autostash'],check=True)
    data={s:json.load(open(os.path.join(R,'posting',c['file']))) for s,c in ACC.items()}
    print(json.dumps(plan(data,now,st),ensure_ascii=False,indent=1))
if __name__=='__main__': main()
