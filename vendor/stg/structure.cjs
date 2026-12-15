// Structural headings from the two StepsToGreat lesson templates. These
// patterns are only used after Markdown tokenization, never on quoted files.
const ROUND = /第[一二三四五六七八九十\d]+轮|费曼(?:诊断)?轮|摸底轮|^(?:Round\s+\d+|Feynman round|Placement round)\b/i;
const QUESTION = /(?:问题|题目|练习题|^(?:Feynman round\s*·\s*)?Question\s+)\s*(\d+)\b/i;
const TAIL = /最终复评|正确答案|^(?:Final Re-?assessment|Correct Answers?|Answer Key)\b/i;
const FEEDBACK = /评估|解析|复评|^(?:(?:Tutor|Round\s+\d+)\s*(?:[·:—-]\s*)?)?(?:Assessment|Re-?assessment|Feedback|Review)\b/i;
module.exports = { ROUND, QUESTION, TAIL, FEEDBACK };
