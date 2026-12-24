import json
import unittest
from unittest.mock import AsyncMock, patch
from tempfile import TemporaryDirectory
from pathlib import Path
from lesson_review import arithmetic, reviewed, Rejected, visual, quality
from service import result, reserve, recent, HTTPException, stages

def draft():
    diagrams=[
        dict(type='scene',title='比较两班',labels=['甲班','乙班'],icons=['group','group']),
        dict(type='bars',title='人数',labels=['甲','乙'],values=[80,20],unit='人'),
        dict(type='formula',title='求均分',parts=['均分','总分','总人数']),
        dict(type='steps',title='求解',lines=['80×80=6400','60×20=1200','(6400+1200)÷100=76'])]
    slides=[dict(title=s,points=['观察','论证'],takeaway='规律',speech='这是一段关于教学环节的完整口语讲稿。') for s in stages]
    for p,d in zip(slides,diagrams):
        p['visual']=d
    return dict(title='加权平均',question='谁对均分的影响更大？',slides=slides,quiz=dict(
        question='一加一等于几？',correct='2',distractors=['1','3'],explanation='1+1=2'))

def approved(**change):
    reply=dict(approved=True,checks=dict.fromkeys(['knowledge','calculation','quiz','visuals','layout','encoding'],True),
               issues=[],fixes=[],pages=['逐页核查记录'+str(i) for i in range(7)],answer='2')
    reply.update(change)
    return reply

def normalize(data):
    return result('classroom',data)

class Review(unittest.IsolatedAsyncioTestCase):
    def test_numeric(self):
        self.assertEqual(arithmetic('（0.1 + 0.2）÷ 30%'),1)
        self.assertIsNone(arithmetic('2**1000'))
        self.assertIsNone(arithmetic('f(3)'))
        self.assertRaises(Rejected,arithmetic,'1÷(2-2)')
        self.assertRaises(ValueError,visual,dict(type='formula',title='坏分母',parts=['a','1','1−1']))

    def test_data(self):
        v=draft()['slides'][1]['visual']
        for bad in [[True,1],[1],[1,float('nan')],[1,10**600]]:
            self.assertRaises(ValueError,visual,{**v,'values':bad})
        self.assertRaises(ValueError,visual,{**v,'type':'shadow','values':[2,0,5]})
        self.assertRaises(ValueError,visual,{**v,'type':'scene','icons':['group','<svg>']})
        self.assertFalse(quality(normalize(draft())))

    def test_shooting_facts(self):
        from lesson_review import guidance
        advice=guidance({'要求':'近投和远投分别从 8/10、3/10 变为 9/10、16/40'})
        self.assertIn('20投11中',advice)
        self.assertIn('50投25中',advice)

    async def test_answer_is_hidden(self):
        model=AsyncMock(return_value=approved())
        lesson=await reviewed(model,draft(),'{}',normalize)
        self.assertEqual(lesson['audit']['passes'],1)
        packet=json.loads(model.await_args.args[1])
        self.assertNotIn('answerIndex',packet['lesson']['quiz'])
        self.assertEqual(packet['lesson']['quiz']['options'],lesson['quiz']['options'])

    async def test_verdict(self):
        for verdict in [approved(answer='1'),approved(pages=[]),approved(approved=1),approved(checks={}),approved(issues=['错误']),{}]:
            with self.assertRaises(Rejected):
                await reviewed(AsyncMock(return_value=verdict),draft(),'{}',normalize)

    async def test_no_override(self):
        for bad in ['1+1=3','11投5中，55%','80人×80分=6401分','7÷0=0','�','\\frac{1}{2}','乱码□']:
            data=draft()
            data['slides'][3]['visual']['lines'][0]=bad
            with self.assertRaises(Rejected):
                await reviewed(AsyncMock(return_value=approved()),data,'{}',normalize)

    def test_misleading_charts(self):
        data=draft()
        data['slides'][5]['visual']=dict(type='shadow',title='两次命中率',labels=['首次','再测'],values=[11,20,50],unit='次')
        data['slides'][2]['visual']['parts']=['年级均分','各班平均分×人数比例之和','总人数']
        data['slides'][1]['visual']['title']='两次对比'
        data['slides'][1]['visual']['labels']=['甲班','乙班']
        data['slides'][4]['takeaway']='平均分提高是充分条件，不是年级均分提高的充分条件'
        self.assertEqual(len(quality(normalize(data))),4)

    def test_shadow_ratio(self):
        data=draft()
        data['slides'][0]['visual']=dict(type='shadow',title='影长对比',labels=['杆','墙'],values=[1.5,2,12],unit='米')
        data['slides'][0]['speech']='水平地面竖直标杆和城墙同一时刻的影长对比。'
        data['slides'][3]['takeaway']='墙高为9米'
        self.assertEqual(quality(normalize(data)),[])
        data['slides'][3]['takeaway']='墙高为12米'
        data['slides'][6]['takeaway']='同一时刻比例才成立'
        self.assertEqual(len(quality(normalize(data))),2)

    async def test_followup(self):
        data=draft()
        data['quiz']['explanation']='1+1=3'
        fix=approved(approved=False,issues=['算错'],fixes=[dict(page=8,fields=dict(explanation='1+1=2'))])
        model=AsyncMock(side_effect=[fix,approved()])
        self.assertEqual((await reviewed(model,data,'{}',normalize))['audit']['passes'],2)
        self.assertIn('1+1=2',model.await_args.args[1])
        with self.assertRaises(Rejected):
            await reviewed(AsyncMock(return_value=fix),data,'{}',normalize)
        with self.assertRaises(TimeoutError):
            await reviewed(AsyncMock(side_effect=TimeoutError()),data,'{}',normalize)

    def test_quota(self):
        with TemporaryDirectory() as directory,patch('service.Path',return_value=Path(directory)/'count'),patch.dict(recent,clear=True):
            self.assertEqual(reserve('ip',minimum=2),1)
            for i in range(2,60):
                self.assertEqual(reserve('ip',True),i)
            self.assertEqual(len(recent['ip']),1)
            self.assertRaises(HTTPException,reserve,'ip',minimum=2)
            self.assertEqual(reserve('ip'),60)
            self.assertRaises(HTTPException,reserve,'ip',True)

    async def test_bad_diagram_must_be_repaired(self):
        data=draft()
        valid=data['slides'][1]['visual']
        data['slides'][1]['visual']={**valid,'type':'pie'}
        fix=approved(approved=False,issues=['图形不支持'],fixes=[dict(page=2,fields=dict(visual=valid))])
        model=AsyncMock(side_effect=[fix,approved()])
        lesson=await reviewed(model,data,'{}',normalize)
        self.assertEqual(lesson['slides'][1]['visual'],valid)
        self.assertEqual(lesson['audit']['passes'],2)
        self.assertNotIn('pie',model.await_args_list[0].args[1])

    async def test_untrusted_patch(self):
        for bad in [{'page':4,'fields':{'audit':True}}, {'page':8,'fields':{'answerIndex':0}}, {}, 'bad']:
            with self.assertRaises(Rejected):
                await reviewed(AsyncMock(return_value=approved(approved=False,fixes=[bad])),draft(),'{}',normalize)
