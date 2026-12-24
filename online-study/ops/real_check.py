import json,subprocess,time,sys
from pathlib import Path
cases={'classroom':{'topic':'利用影子的长度估算树高','level':'初中生','goal':'用相似三角形和校园中的一次实测，安排一道带数字的题目。'},
       'essay':{'task':'以一次等待为主题，写有细节的记叙文','title':'站台的灯','kind':'记叙文','essay':'天快黑了，我还站在车站等父亲。站台的灯把我的影子慢慢拉长。身边的人上了车，下了车，我把口袋里的车票攥成一团。忽然我听见远处传来了自行车铃的声音，父亲推着那辆旧车冲我笑了笑。我突然觉得，等待也没有那么久。'}}
for mode in (sys.argv[1:] or cases):
    start=time.monotonic()
    args=['curl','--max-time','94','--noproxy','*','-sS','-H','Content-Type: application/json','-H','X-Study: 1','--data-binary','@-','--unix-socket',str(Path.home()/'projects/zhiyuan/shared/study/api.sock'),'http://localhost/'+mode+'/api/generate']
    data=json.loads(subprocess.check_output(args,input=json.dumps(cases[mode],ensure_ascii=False).encode()))
    if 'result' not in data:
        print(mode,str(data.get('detail'))[:80],flush=True)
        sys.exit(1)
    result=data['result']
    print(mode,data['model'],round(time.monotonic()-start,2),result.get('scores') or (result['title'],len(result['slides']),result['quiz']['question']),flush=True)
