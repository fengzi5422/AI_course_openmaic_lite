import unittest
import json
from service import prompts,result,stages,citation,paragraphs

class Checks(unittest.TestCase):
    def test_minimum(self):
        with self.assertRaises(ValueError):
            prompts('essay',dict(kind='议论文',title='我',task='题目',essay='短文'))
    def test_fields(self):
        with self.assertRaises(ValueError):
            prompts('classroom',dict(topic='a'*81,goal='',level='小学'))
    def test_course(self):
        slides=[dict(title=s,points=['观察','论证'],takeaway='规律',speech='这是一段关于教学环节的完整口语讲稿。') for s in stages]
        data=dict(title='课',question='问题',slides=slides,quiz=dict(question='测试',correct='1',distractors=['2','3'],explanation='解释'))
        parse=lambda:result('classroom',json.dumps(data))
        self.assertEqual([s['stage'] for s in parse()['slides']],stages)
        for _ in range(12):
            q=parse()['quiz']
            self.assertEqual(q['options'][q['answerIndex']],'1')
        slides[0]['points'][0]='年级平均分下降到68分'
        self.assertNotIn('68',json.dumps(parse()['slides'][0],ensure_ascii=False))
        data['quiz']['correct']='2'
        self.assertRaises(ValueError,parse)
        data['quiz']['correct']='1'
        slides.pop()
        self.assertRaises(ValueError,parse)
    def test_grading(self):
        scores=dict(vocabulary=9,logic=18,content=17,style=9)
        data=dict(scores=scores,basis={k:dict(quote='确实写过',reason='判断需要回到原文进行核实。') for k in scores},
            corrections=[dict(original='从未写过',correction='替换',reason='说明')],suggestions=['建议1','建议2','建议3'],
            structure='第一段',review='点评',highlights='亮点',
            better_version=dict(paragraph=2,rewritten_paragraph='重写',improvement_notes='解释'))
        scores['total']=99
        parse=lambda:result('essay',json.dumps(data),'开头\n\n确实写过的原句。')
        r=parse()
        self.assertEqual(r['scores']['total'],53)
        self.assertEqual(r['better_version']['original_paragraph'],'确实写过的原句。')
        self.assertEqual(r['corrections'],[])
        self.assertEqual(r['unmatched'],1)
        self.assertEqual(r['basis']['style']['paragraph'],2)
        data['better_version']['paragraph']=3
        self.assertRaises(ValueError,parse)
        data['better_version']['paragraph']=1
        scores['content']=90
        self.assertRaises(ValueError,parse)
    def test_citation(self):
        lines=paragraphs('第一段\n \n第二段')
        self.assertEqual(citation('“第二段”',lines)['paragraph'],2)
        self.assertIsNone(citation('杜撰内容',lines)['paragraph'])
    def test_prompt(self):
        text='第一段说明事情发生的经过。'*5+'\n\n结论'
        system,user=prompts('essay',dict(kind='议论文',title='题目',task='要求',essay=text))
        self.assertEqual(json.loads(user)['正文'][1],{'段号':2,'内容':'结论'})
        self.assertIn('高中',system)
