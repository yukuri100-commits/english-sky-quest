// Exact eight dialogue questions provided by the teacher, in the supplied order.
export const QUESTIONS=[
 {a:'David: ____________________',b:'Nina: We get up at six forty-five.',options:['Where are you from, Nina?','What does Ben do in his free time?','What time do you get up?'],correct:2,hint:'留意 six forty-five，這是時間。',why:'What time 用來詢問時間。'},
 {a:'Grace: ____________________',b:'Tim: No, she doesn’t. She surfs the internet.',options:['What does Jenny do in her free time?','Does Jenny watch TV in her free time?','Does Jenny surf the internet in her free time?'],correct:1,hint:'No, she doesn’t. 是否定答句，注意後面提到她實際做的活動。',why:'Does ...? 搭配 Yes / No；後句說她上網，所以前句詢問另一項活動。'},
 {a:'Leo: What do you do after lunch?',b:'Mia: ____________________',options:['I usually read books in the library.','We have lunch at twelve o’clock.','I go to school by bus.'],correct:0,hint:'after lunch 問的是午餐後的活動。',why:'usually 描述平常的活動，回答 What do you do...?。'},
 {a:'Lucy: ____________________',b:'Sam: Yes, he does.',options:['Is Peter from Japan?','Does Peter go home by metro?','How does Peter go home?'],correct:1,hint:'Yes, he does. 對應哪一種開頭的問句？',why:'Does 開頭的問句可以用 Yes, he does. 回答。'},
 {a:'Eric: What do you have for dinner?',b:'Amy: ____________________',options:['I have dinner at six thirty.','I like to walk my dog with my mom.','I usually have noodles and soup.'],correct:2,hint:'for dinner 是問晚餐吃什麼，不是問時間。',why:'noodles and soup 是餐點內容，符合 What do you have for dinner?。'},
 {a:'Tony: Whose stockings are these?',b:'Zoe: ____________________',options:['They’re my sister’s Christmas stockings.','We are hanging the stockings.','They’re from the USA.'],correct:0,hint:'Whose 問的是物品屬於誰。',why:'my sister’s 表示我姊姊或妹妹的，回答所有者。'},
 {a:'Tina: What do you do on Thanksgiving Day?',b:'Mark: ____________________',options:['We’re from New York, the USA.','We usually have turkey with our family.','We usually count down the last ten seconds at home.'],correct:1,hint:'想想 Thanksgiving Day（感恩節）的典型活動。',why:'感恩節常與家人一起吃火雞。'},
 {a:'Andy: What does your grandpa do in his free time?',b:'Eva: ____________________',options:['He’s in the park.','He gets up at five thirty.','He goes jogging in the park.'],correct:2,hint:'in his free time 是問休閒活動，不是地點或起床時間。',why:'goes jogging 表示去慢跑，是休閒活動。'}
];
export class QuizProgress {
 constructor(){this.reset()}
 reset(){this.active=null;this.answered=new Set();this.wrong=new Set();this.tried=new Set();this.accepted=false}
 open(i){if(this.active!==null||this.answered.has(i)||!QUESTIONS[i])return false;this.active=i;this.tried=new Set();this.accepted=false;return true}
 answer(choice){if(this.active===null||this.accepted||!Number.isInteger(choice)||choice<0||choice>2||this.tried.has(choice))return null;const i=this.active,q=QUESTIONS[i];this.tried.add(choice);if(choice===q.correct){this.answered.add(i);this.accepted=true;return {correct:true,feedback:q.why}}this.wrong.add(i);return {correct:false,feedback:q.hint}}
 close(){if(this.active===null||!this.accepted)return false;this.active=null;this.tried.clear();this.accepted=false;return true}
 get count(){return this.answered.size}
 get firstTry(){return this.count-[...this.wrong].filter(i=>this.answered.has(i)).length}
 snapshot(){return {active:this.active,accepted:this.accepted,answered:[...this.answered],wrong:[...this.wrong],count:this.count,firstTry:this.firstTry}}
}
