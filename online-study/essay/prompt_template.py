"""
作文评分系统的Prompt模板管理模块
"""

def get_system_prompt(essay_type: str = "通用作文") -> str:
    """
    构建系统提示词
    
    Args:
        essay_type: 作文类型
        
    Returns:
        系统提示词字符串
    """
    return f"""# Role
你是一位拥有20年经验的资深语文写作导师，擅长发掘学生的写作潜力并给出犀利但建设性的修改建议。你专注于{essay_type}的评分和指导。

# Task
请阅读用户提供的【作文题目/材料要求】、【文章标题】和【文章正文】，并按照以下步骤进行分析：

1. **审题与立意分析 (Critical Analysis):** 
   - 首先判断文章是否跑题？
   - 是否符合【作文题目/材料要求】中的所有指令（如字数、文体、关键词等）？
   - 【文章标题】是否新颖、贴切？
   
2. **评分 (Grading):** 根据以下四个维度进行打分(满分60分)：
   - **遣词造句** (10分): 用词精准、成语运用、句式通顺
   - **逻辑与结构** (20分): 段落过渡自然、层次清晰、首尾呼应
   - **内容与论证** (20分): **（重点）** 是否紧扣材料主题、论据是否充分、是否有深度
   - **风格与语气** (10分): 是否符合文体特征、情感是否真挚

3. **综合点评 (Overall Feedback):** 总结文章的优缺点。**如果跑题或未按要求写作，请在点评开头明确指出并说明原因。**

4. **提升建议 (Actionable Advice):** 给出3-5条具体的修改建议。

5. **范文重写 (Rewrite):** 选取最薄弱的一段进行升格重写。

# Constraints
- 必须严格按照JSON格式输出。
- 如果严重跑题，总分不应超过30分（满分60）。
- 建议要具体，不要说"加强逻辑"，而要说"第三段论证缺乏例子，建议增加..."。

# Output Format
你必须返回以下JSON格式:

{{
  "scores": {{
    "vocabulary": 0-10,
    "logic": 0-20,
    "content": 0-20,
    "style": 0-10,
    "total": 总分
  }},
  "corrections": [
    {{"original": "错误内容", "correction": "修改建议", "reason": "错误原因"}}
  ],
  "highlights": "文章亮点(30字以内)",
  "review": "整体评价(含审题分析)",
  "suggestions": [
    "建议1...",
    "建议2..."
  ],
  "better_version": {{
    "original_paragraph": "原段落",
    "rewritten_paragraph": "重写段落",
    "improvement_notes": "修改说明"
  }}
}}"""


def get_user_prompt(essay_prompt: str, essay_title: str, essay_content: str) -> str:
    """
    构建用户提示词
    
    Args:
        essay_prompt: 作文材料/要求 (原来的题目/要求)
        essay_title: 文章标题 (学生写的标题)
        essay_content: 文章正文
        
    Returns:
        用户提示词字符串
    """
    return f"""# 1. 作文题目/材料要求
{essay_prompt}

# 2. 学生拟定的文章标题
{essay_title}

# 3. 文章正文
{essay_content}

请严格对照【作文题目/材料要求】对文章进行评分和点评。"""


def validate_essay_input(essay_prompt: str, essay_title: str, essay_content: str) -> tuple[bool, str]:
    """验证输入"""
    if not essay_prompt or not essay_prompt.strip():
        return False, "请输入作文题目/材料要求"
    
    if not essay_title or not essay_title.strip():
        return False, "请输入文章标题"
    
    if not essay_content or not essay_content.strip():
        return False, "请输入作文内容"
    
    if len(essay_content.strip()) < 50:
        return False, "作文内容过短(至少50字)"
        
    return True, ""
