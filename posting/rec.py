import json,sys,datetime,subprocess,os,fcntl
# usage: python3 posting/rec.py [en] IDX key=value ...   (NOW = current UTC time, NULL = empty)
# Commits and pushes. Exits with an error if the push fails: then do NOT post.
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def git(*a,check=True): return subprocess.run(['git','-C',R,*a],check=check)
os.makedirs(os.path.join(R,'posting','local'),exist_ok=True)
lock=open(os.path.join(R,'posting','local','rec.lock'),'w'); fcntl.flock(lock,fcntl.LOCK_EX)  # one writer at a time
a=sys.argv[1:]
f='schedule_en.json' if a[0]=='en' else 'schedule.json'
if a[0]=='en': a=a[1:]
git('pull','-q','--rebase','--autostash')
p=os.path.join(R,'posting',f); e=json.load(open(p)); x=e[int(a[0])]
for k,done in (('ig_attempt_at','instagram_media_id'),('yt_attempt_at','youtube_id')):
    if k+'=NOW' in a[1:] and (x.get(k) or x.get(done)): sys.exit('ALREADY CLAIMED by another run: do NOT post')
for kv in a[1:]:
    k,v=kv.split('=',1)
    if v=='NOW': v=datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%M:%SZ')
    if v=='NULL': v=None
    x[k]=v
with open(p,'w') as h: json.dump(e,h,ensure_ascii=False,indent=2); h.write('\n')
files=['posting/'+f]
if any(kv.startswith('youtube_id=') and kv!='youtube_id=NULL' for kv in a[1:]):
    r=os.path.join(R,'posting','README.md'); L=open(r).read().split('\n')
    day=datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=5,minutes=30))).date()
    L=[f"yt_queue_last: {'english' if f=='schedule_en.json' else 'hinglish'} ({x.get('slug')}, {day})" if l.startswith('yt_queue_last:') else l for l in L]
    open(r,'w').write('\n'.join(L)); files.append('posting/README.md')
msg=("Posting EN: " if f=='schedule_en.json' else "Posting: ")+f"{x['keyword']} {x.get('slug','')} "+' '.join(a[1:])
git('commit','-qm',msg,'--',*files)
if git('push','-q',check=False).returncode:
    git('pull','-q','--rebase','--autostash'); git('push','-q')
print('recorded',f,x['keyword'],x.get('slug'))
