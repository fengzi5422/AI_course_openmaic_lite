"""Install a private runtime outside the web root. Never copy the full RAG environment."""
import os,json,shutil
from pathlib import Path
os.umask(0o077)
home=Path.home()
base=home/'.local/share/fengzi-study'
sock=home/'projects/zhiyuan/shared/study'
base.mkdir(exist_ok=False)
for name in ['private','app','state','app/dist','app/essay']:
    (base/name).mkdir()
sock.mkdir(exist_ok=False)
sock.chmod(0o755)
values={}
for line in (home/'projects/zhiyuan/.env').read_text().splitlines():
    k,_,v=line.partition('=')
    if k in ['LLM_BASE_URL','LLM_MODEL','LLM_API_KEY']:
        values[k]=v.strip().strip('"').strip("'")
assert values['LLM_BASE_URL'].rstrip('/')=='https://token.sensenova.cn/v1'
assert values['LLM_MODEL']=='sensenova-6.8-flash-lite' and values['LLM_API_KEY']
(base/'private/model.json').write_text(json.dumps(dict(base=values['LLM_BASE_URL'].rstrip('/'),key=values['LLM_API_KEY'],model=values['LLM_MODEL'])))
shutil.copytree(home/'.local/share/projects-preview/runtime_py',base/'runtime_py',ignore=shutil.ignore_patterns('__pycache__','*.pyc'))
for file,target in [('ops/compose.yaml','compose.yaml'),('service.py','app/service.py'),('lesson_review.py','app/lesson_review.py'),('essay/prompt_template.py','app/essay/prompt_template.py')]:
    shutil.copyfile(file,base/target)
