"""Round-trip the public sample exports with the independent python-pptx reader."""
import sys
import re
from io import BytesIO
from pathlib import Path
from zipfile import ZipFile
from xml.etree import ElementTree as ET
from pptx import Presentation

def check(path):
    def slide_text(slide):
        return '\n'.join(shape.text for shape in slide.shapes if shape.has_text_frame)
    with ZipFile(path) as z:
        assert z.testzip() is None
        for name in z.namelist():
            if name.endswith(('.xml','.rels')):
                ET.fromstring(z.read(name))
    doc=Presentation(path)
    assert len(doc.slides)==10
    illustrated=0
    for slide in doc.slides:
        assert slide_text(slide).strip()
        assert not any(s in slide_text(slide) for s in ('�','□','\\frac'))
        texts=[shape for shape in slide.shapes if shape.has_text_frame]
        for i,b in enumerate(texts):
            assert not re.search(r'\d\n\d', b.text), b.text
            assert b.left>=0 and b.top>=0
            assert b.left+b.width<=doc.slide_width and b.top+b.height<=doc.slide_height
            for a in texts[:i]:
                assert (a.left+a.width<=b.left or b.left+b.width<=a.left or
                        a.top+a.height<=b.top or b.top+b.height<=a.top), (a.text,b.text)
        if any(shape._element.tag.endswith('}pic') for shape in slide.shapes):
            illustrated+=1
        assert slide.has_notes_slide and slide.notes_slide.notes_text_frame.text.strip()
        assert slide._element.find('.//{*}blip') is not None
    assert illustrated>=4, illustrated
    if path.name=='校订验证.pptx':
        assert '两次考试的人数分布' in slide_text(doc.slides[2])
    if path.name.startswith('平均数里的反转'):
        assert '平均数里的反转' in slide_text(doc.slides[0])
        assert illustrated==7
        assert '80人' in slide_text(doc.slides[2])
        assert '66' in slide_text(doc.slides[4])
        assert '正确选项' in slide_text(doc.slides[9])
    first=next(s for s in doc.slides[0].shapes if s.has_text_frame)
    first.text='重新编辑课件'
    buf=BytesIO()
    doc.save(buf)
    buf.seek(0)
    assert '重新编辑课件' in slide_text(Presentation(buf).slides[0])
    print(path.name,f'10 页 · {illustrated} 页图解 · 文字框无越界和重叠 · 备注、编辑、重开通过')

if __name__=='__main__':
    files=list(Path(sys.argv[1]).glob('*.pptx'))
    assert files
    for f in files:
        check(f)
