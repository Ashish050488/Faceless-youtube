# sow027 — NVIDIA RTX Spark superchip (LONG, ~8.5 min)
[CH1 0:00 NVIDIA's AI superchip, in a Windows PC]
This little box costs forty-four ninety-nine. And the whole computer runs on one chip.
NVIDIA's RTX Spark.
NVIDIA calls it a superchip. It's the brain of a whole new kind of Windows PC.
Laptops got it in October. And since November eighteenth, you can buy tiny desktops with it.
From Asus, from MSI, from Dell. And this week, from Microsoft too.
So today, let's open it up. How does this chip actually work?
What's the real story behind NVIDIA's big numbers?
And is it worth that price? Spec, or wreck?
Let's go.
[CH2 0:41 Two chips in one]
Okay, so first. Your normal PC has a processor, and a separate graphics card.
Two parts. Two boxes of memory. Connected by a long road.
RTX Spark puts both on one package.
On one side, there's the CPU. NVIDIA calls it Grace.
It has twenty cores. Ten big, fast ones, and ten small, efficient ones.
The big ones run up to four point one gigahertz.
The small ones top out at two point eight. They handle the easy stuff.
And here's a surprise. NVIDIA didn't build this part alone.
It co-designed the CPU with MediaTek. Yeah, the phone chip company.
And these are Arm cores. Like a phone's, not like Intel's or AMD's.
On the other side, there's the graphics. It's Blackwell, NVIDIA's latest design.
Six thousand, one hundred and forty-four CUDA cores.
CUDA cores are the tiny workers that crunch graphics, and AI.
[CH3 1:46 The bridge, and the memory trick]
So how do the two halves talk?
Through a bridge NVIDIA calls NV Link C two C. Chip to chip.
It moves up to six hundred gigabytes a second. Both ways added together.
Now here's the clever part. The memory.
In a normal PC, the graphics card has its own memory. Separate, and limited.
If an AI model doesn't fit in there, it slows right down. Or it won't run.
RTX Spark doesn't split it. There's one big pool. Up to a hundred and twenty-eight gigabytes.
The CPU and the GPU share all of it.
Picture one giant desk, instead of two small ones.
And why does that matter to you?
Because AI models are huge. They need to sit in memory, all at once.
NVIDIA says this chip runs models up to a hundred and twenty billion parameters.
Right on your desk. No internet. No cloud.
Your data can stay right there, in the box.
[CH4 2:57 Wait, I've seen this chip before]
Here's the wild part. You've kind of seen this chip before.
Remember DGX Spark? NVIDIA's tiny AI supercomputer, for developers?
It's built on the same superchip family. It's called G B ten.
The big difference? DGX Spark runs Linux.
RTX Spark runs Windows. Windows eleven, built for Arm.
So NVIDIA took its AI lab box. And turned it into a PC you can game on.
At least, that's the idea.
[CH5 3:28 One petaflop? Read the fine print]
Now, the number on the box.
NVIDIA says up to one petaflop of AI performance.
A petaflop is a million billion calculations, every second.
Sounds huge, right? It is. But read the fine print.
It's measured in something called F P four.
That's a very low-precision number format. Small, rough numbers that AI can use, fast.
So it's a peak, under ideal conditions.
Digit's review warns you can't compare it with a laptop's NPU score.
And it doesn't tell you how fast your chatbot will answer.
Fair? It's a real number. Just not an everyday one.
So in our score, it counts as claimed. Not tested.
[CH6 4:16 Can it game?]
Okay, so can you game on it?
Reviewers ran the benchmarks.
In 3DMark Steel Nomad, Digit measured two thousand, nine hundred and ninety-one.
A laptop RTX five thousand seventy scored two thousand, nine hundred and forty-four.
That's basically a tie!
Windows Central found it close to an RTX forty-seventy.
So it's mid-range gaming-card power, from a chip with no separate card.
But here's the catch.
Most PC games are written for Intel and AMD chips. Not for Arm.
So Windows translates them, live, while you play. Microsoft calls that Prism.
Tom's Hardware found that translation slows down games that lean on the CPU.
And remember that shared memory? It has a speed limit.
Three hundred gigabytes a second, shared by everything.
So in demanding games, you'll need DLSS and frame generation. That's how you hit sixty frames a second.
It games. But gaming isn't what it's best at.
[CH7 5:23 What it's actually great at]
So what is it best at? AI.
Windows Central called AI its strongest workflow, by far.
Tom's Hardware agrees. It impresses in local AI.
Running models, testing agents, building apps. That's its home turf.
And if you build AI apps, there's one more thing.
It runs the full CUDA stack. The same tools NVIDIA's data-center chips use.
Write your code here. It runs on NVIDIA's big GPUs later.
[CH8 5:54 The boxes, and the prices]
Now, the part you've been waiting for. The price.
The Asus ProArt GR1X starts at forty-four ninety-nine.
That's with sixty-four gigs of memory, and one terabyte of storage.
It's fifteen centimetres wide. About five tall. Under one and a half kilos.
And it's cooled to run at up to a hundred and forty watts.
MSI's EdgeMesa got a three hundred dollar price cut. Now it's forty-three ninety-nine.
Microsoft's Surface Dev Box? Fifty-nine ninety-nine.
But it only comes one way. A hundred and twenty-eight gigs, two terabytes.
Double the memory. And fifteen hundred dollars more than the cheapest Asus.
So, be honest. Would you pay that much for a mini PC?
[CH9 6:46 Verdict: spec or wreck?]
[VERDICT]
Bottom line? Let's score it, with our six-part benchmark.
Price versus rivals. We couldn't verify three same-spec rivals. So, half points. Twelve and a half.
The petaflop claim. Real, but fine print. Twelve out of twenty.
New, or best in class? It matches the best. It doesn't beat them. Eight.
Lasts and can be fixed? No teardown yet. Storage is upgradeable. Seven and a half.
The catch. Games run through translation, and it costs a lot. Eight.
Can you buy it? Yes, right now. Ten out of ten.
Total? Fifty-eight out of a hundred.
By our score, it's a spec.
Get one if you build or run AI on your own desk.
If you just want a gaming PC, this isn't the one.
So, tell me. Would you run AI at home, or keep using the cloud?