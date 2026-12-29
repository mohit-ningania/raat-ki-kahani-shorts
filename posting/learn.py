"""Compares every reel's results and prints what separates the winners.
Input: posting/local/ig.json, a list of Windsor get_data rows (media_id, media_views, media_reach, media_like_count,
media_comments_count, media_shares, media_saved, media_reel_avg_watch_time in ms, media_reel_skip_rate).
Compares only within one account. Reels younger than 48 h are left out."""
import json,os,statistics as st
from datetime import datetime,timedelta,timezone
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
rows={r['media_id']:r for r in json.load(open(R+'/posting/local/ig.json'))}
now=datetime.now(timezone.utc); IST=timedelta(hours=5,minutes=30)
def rank(v): s=sorted(v); return [sum(x<y for x in s)+(sum(x==y for x in s)-1)/2 for y in v]
def rho(a,b):
    a,b=rank(a),rank(b); ma,mb=st.mean(a),st.mean(b)
    d=(sum((x-ma)**2 for x in a)*sum((y-mb)**2 for y in b))**.5
    return sum((x-ma)*(y-mb) for x,y in zip(a,b))/d if d else 0
for f,name in (('schedule.json','HINGLISH'),('schedule_en.json','ENGLISH')):
    out=[]
    for e in json.load(open(f'{R}/posting/{f}')):
        r=rows.get(e.get('instagram_media_id'))
        if not r or not e.get('posted_at_utc'): continue
        t=datetime.fromisoformat(e['posted_at_utc'].replace('Z','+00:00'))
        if now-t<timedelta(hours=48): continue
        w=r.get('watch_s') or r['media_reel_avg_watch_time']/1000; sk=r.get('skip',r.get('media_reel_skip_rate'))
        p=f"{R}/videos/{e['slug'].split('-again')[0]}/script.txt"; txt=' '.join(open(p).read().split()) if os.path.exists(p) else ''
        out.append(dict(slug=e['slug'],v=r['media_views'],w=w,sk=sk,save=(r['media_saved']+r['media_shares'])/r['media_reach']*1000,
            t=t+IST,words=len(txt.split()),q='?' in txt[:90],hook=txt[:95],c=r['media_comments_count']))
    out.sort(key=lambda x:-x['v']); med=st.median(x['v'] for x in out)
    print(f"\n## {name}: {len(out)} reels, median {med:.0f} views")
    print('views watch skip% save+share/1k  posted(IST)     words slug | opening words')
    for x in out: print(f"{x['v']:5.0f} {x['w']:5.1f} {x['sk']*100:4.0f} {x['save']:6.1f}  {x['t']:%a %d %b %H:%M}  {x['words']:3} {x['slug']} | {x['hook']}")
    v=[x['v'] for x in out]
    print('Link with views (-1..1, needs about 0.4+ to mean much): '+', '.join(f"{n} {rho([g(x) for x in out],v):+.2f}" for n,g in
        (('watch time',lambda x:x['w']),('skip rate',lambda x:x['sk']),('save+share rate',lambda x:x['save']),('script words',lambda x:x['words']))))
    for lab,g in (('time',lambda x:'morning <12' if x['t'].hour<12 else 'day 12-18' if x['t'].hour<18 else 'evening 18+'),('opens with question',lambda x:x['q'])):
        for k in sorted({g(x) for x in out},key=str):
            z=[x['v'] for x in out if g(x)==k]; print(f"{lab} = {k}: {len(z)} reels, median {st.median(z):.0f}, above median {sum(a>med for a in z)}/{len(z)}")
