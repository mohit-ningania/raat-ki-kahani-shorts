import json,sys,datetime,subprocess,os
# usage: python3 posting/rec.py [en] IDX key=value ...   (value NOW = current UTC time)
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
a=sys.argv[1:]
f='schedule_en.json' if a[0]=='en' else 'schedule.json'
if a[0]=='en': a=a[1:]
p=os.path.join(R,'posting',f); e=json.load(open(p)); x=e[int(a[0])]
for kv in a[1:]:
    k,v=kv.split('=',1)
    if v=='NOW': v=datetime.datetime.now(datetime.UTC).strftime('%Y-%m-%dT%H:%M:%SZ')
    x[k]=v
json.dump(e,open(p,'w'),ensure_ascii=False,indent=2); open(p,'a').write('\n')
msg=("Posting EN: " if f=='schedule_en.json' else "Posting: ")+f"{x['keyword']} {x.get('slug','')} "+' '.join(a[1:])
subprocess.run(['git','-C',R,'commit','-qam',msg+"\n\nCo-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>\nClaude-Session: https://claude.ai/code/session_01Do6BwrRz2ygpmroQfQpqB1"],check=True)
subprocess.run(['git','-C',R,'push','-q'],check=True)
print('recorded',f,x['keyword'],x.get('slug'))
