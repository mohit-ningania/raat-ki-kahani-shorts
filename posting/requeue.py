"""Queues an old reel again: requeue.py hi|en SLUG 2027-01-05T13:30  (IST). Commits and pushes.
Refuses a reel posted in the last 21 days, one already waiting, or a slot within 3 h of another on that account."""
import json,os,subprocess,sys
from datetime import datetime,timedelta,timezone
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); s,slug,t=sys.argv[1:4]
f='posting/'+{'hi':'schedule.json','en':'schedule_en.json'}[s]
def git(*a): subprocess.run(['git','-C',R,*a],check=True)
def when(x): return datetime.fromisoformat(x.replace('Z','+00:00'))
git('pull','-q','--rebase','--autostash'); es=json.load(open(f'{R}/{f}'))
ist=datetime.fromisoformat(t).replace(tzinfo=timezone(timedelta(hours=5,minutes=30))); utc=ist.astimezone(timezone.utc)
same=[e for e in es if e['slug'].split('-again')[0]==slug]
if not same: sys.exit('no such slug')
if any(not e.get('instagram_media_id') for e in same): sys.exit('already waiting')
if utc-max(when(e['posted_at_utc']) for e in same)<timedelta(days=21): sys.exit('posted less than 21 days before that slot')
if any(not e.get('instagram_media_id') and abs(when(e['post_at_utc'])-utc)<timedelta(hours=3) for e in es): sys.exit('too close to another reel')
keep=('keyword','title','caption','tags','video_url','instagram_account','youtube_account')
n={'slug':f'{slug}-again{len(same)}',**{k:same[0][k] for k in keep if k in same[0]},'post_at_utc':utc.strftime('%Y-%m-%dT%H:%M:%SZ'),'post_at_ist':ist.isoformat(),
   'instagram_media_id':None,'youtube_id':None,'youtube_status':'not uploaded','ig_link_comment_id':None,'posted_at_utc':None,'repost_of':slug}
es.append(n)
with open(f'{R}/{f}','w') as h: json.dump(es,h,ensure_ascii=False,indent=2); h.write('\n')
git('commit','-qm',f'Queue again: {n["slug"]}','--',f); git('push','-q'); print('queued',n['slug'],n['post_at_ist'])
