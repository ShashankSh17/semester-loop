# six gates: 1 a lazy student does it this week, 2 nobody loses by joining, 3 useful alone on day one,
# 4 not one prompt away in ChatGPT/Gemini, 5 the student ends up knowing it without AI, 6 no cheating/legal trap
G=['pull','no loser','day one','not a prompt','learning','safe']
I=[("Hot Seat on your own file",1,1,1,.5,1,1),("File check against class slides",1,1,1,1,.5,1),
("Kya Poocha to the whole class",.5,0,0,1,.5,.5),("Pass It Down to juniors",.5,1,0,1,.5,.5),("Friends-only question swap",1,1,0,.5,.5,.5),
("Class Notebook by the CR",1,1,1,1,.5,1),("Missed-class catch-up",1,1,.5,1,.5,1),("Answer Bank in exam English",1,1,1,1,1,1),
("Exam-Night Clock in hours",1,1,1,1,1,1),("Night-Before Plan",1,1,1,.5,1,1),("Group Hot Seat for PPTs",1,1,1,1,1,1),
("Throwback question",.5,1,1,1,1,1),("Interview replay",1,1,.5,.5,1,1),("Defended stamp for professors",.5,1,0,1,1,.5),
("After-Class Recall",0,1,1,.5,1,1),("Daily Five",0,1,1,0,1,1),("Memory Meter in percent",0,1,1,.5,1,1),("Squad voice notes",.5,1,0,.5,1,1),
("Question predictor",1,1,1,.5,0,.5),("Marks leaderboard",.5,0,0,1,0,.5),("Money deposit",0,0,1,1,.5,0),("AI rewrite of assignment",1,1,1,0,0,0),
("Exam-night summaries",1,1,1,0,0,1),("Focus lock",0,1,1,1,0,1),("Notes marketplace",.5,.5,0,.5,0,0),("Lecture recorder",.5,1,1,0,0,.5)]
for n,*g in sorted(I,key=lambda r:(min(r[1:])==0,-sum(r[1:]))):
    print(f"{'DROP' if min(g)==0 else 'KEEP':4} {sum(g):.1f}/6 {n:34}", 'fails: '+', '.join(a for a,b in zip(G,g) if b==0) if min(g)==0 else 'fix: '+', '.join(a for a,b in zip(G,g) if b==.5))
