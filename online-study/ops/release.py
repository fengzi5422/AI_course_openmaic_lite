"""Deploy one study worker. Preserve private configuration and the existing quota."""
import argparse, json, os, shutil, subprocess, time
from pathlib import Path
root=Path.home()/'.local/share/fengzi-study'
source=Path(__file__).resolve().parents[1]
sock=Path.home()/'projects/zhiyuan/shared/study/api.sock'
args=argparse.ArgumentParser()
args.add_argument('action',choices=['install','restore'])
args.add_argument('revision')
args=args.parse_args()
if not args.revision.isalnum():
    raise SystemExit('Invalid backup name')
os.umask(0o077)
backup=Path.home()/'backups/fengzi-study'/args.revision
def health():
    return json.loads(subprocess.check_output(['curl','--noproxy','*','--max-time','3','-fsS','--unix-socket',str(sock),'http://localhost/health'],stderr=subprocess.DEVNULL))
def switch(src,recovery=False):
    files=['service.py','essay/prompt_template.py','dist/app.js','dist/app.css','dist/classroom.html','dist/essay.html']
    for opt in ['lesson_review.py','dist/study.html','dist/pptx.js']:
        if (src/opt).is_file():
            files.append(opt)
    for path in files:
        if not (src/path).is_file():
            raise RuntimeError(path)
    if not recovery and health()!=dict(ok=True,busy=False):
        raise SystemExit('Worker busy')
    for path in files:
        target=root/'app'/path
        stage=target.with_suffix('.next')
        shutil.copyfile(src/path,stage)
        stage.replace(target)
    subprocess.run(['docker','compose','-f',str(root/'compose.yaml'),'restart','-t','145','study'],check=True)
    for _ in range(45):
        time.sleep(1)
        try:
            if health()['ok']:
                return
        except subprocess.CalledProcessError:
            pass
    raise RuntimeError('health check')
if args.action=='install':
    shutil.copytree(root/'app',backup)
    try:
        switch(source)
    except Exception:
        if backup.exists():
            switch(backup,True)
        raise
else:
    switch(backup,True)
print('Ready',args.action,backup.name)
