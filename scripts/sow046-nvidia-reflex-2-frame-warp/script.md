# sow046 — NVIDIA Reflex 2 Frame Warp: how bending a frame cuts lag (LONG, ~8 min)
[CH1 0:00 Your shot is late, not your aim]
You flick your mouse. You line up the shot. You click.
And somehow, you still miss.
Was it your aim? Maybe not.
Maybe the picture on your screen was already old.
This week, NVIDIA finally switched on a trick to fix that.
It's called Reflex 2, with Frame Warp.
And NVIDIA says it cuts lag by up to seventy-four percent.
Here's the wild part. It doesn't draw frames faster.
It bends a frame that's already finished.
So today, let's open it up. How does it actually work?
Why did it take almost two years?
And there's one catch you'll want to hear before you turn it on.
Spec, or wreck? Let's go.
[CH2 0:48 The journey of one mouse flick]
Okay, so first. What is lag, really?
Picture one mouse flick, and follow it.
Your mouse sends the move to the game.
The CPU works out what happens. Where you're looking. What moved.
Then it puts that job in a line. Engineers call it the render queue.
Next, the graphics card, the GPU, draws the picture.
And finally, your monitor shows it.
Mouse. CPU. Queue. GPU. Display.
Every step adds a few milliseconds.
Add them all up, and that's your PC latency.
Now, one frame doesn't last long.
At seventy frames a second, a new one arrives every fourteen milliseconds.
Sounds tiny, right?
But NVIDIA's own esports research found something big.
Frames updated with fresher mouse input? Players finished an aiming test thirty percent faster.
So those few milliseconds really do show up in your aim.
[CH3 1:47 Reflex 1: kill the queue]
NVIDIA's first fix came back in twenty-twenty. Plain old Reflex.
Its idea was simple. Stop the line from piling up.
Without it, the CPU can run ahead of the GPU.
Jobs stack up in that queue, and they wait.
And while they wait, your mouse move gets older.
Reflex paces the CPU, so it hands work over just in time.
The queue basically disappears.
And the game can read your mouse a little later, so it's fresher.
Here's NVIDIA's test in a shooter called The Finals.
A GeForce RTX fifty-seventy, at four K, settings maxed out.
With Reflex off, latency was fifty milliseconds.
With Reflex on, twenty-six.
That's roughly half, just by fixing the line.
But there's a limit.
Even with no queue, the GPU still needs time to draw the frame.
And while it draws, you keep moving your mouse.
So the frame shows where you were aiming, not where you're aiming now.
How do you beat that?
[CH4 2:57 Frame Warp: bend the finished frame]
This is where Frame Warp comes in.
While the GPU is still drawing a frame, the CPU keeps working.
It reads your newest mouse input.
And it works out where your camera should be pointing now.
Then, right before the frame goes to your monitor, Frame Warp grabs it.
And it shifts the whole image to that newer camera angle.
Picture a photo printed a moment too early.
Instead of a new one, you slide it to where you turned.
NVIDIA does this as late as it possibly can.
So what you see matches your hand, not the past.
Get this. VR headsets have used a similar trick, called reprojection, for years.
It keeps the view steady when you turn your head.
NVIDIA is bringing that idea to a flat screen, in a fast shooter.
And that's much harder to get right.
[CH5 3:59 The holes problem]
But wait. If you slide a picture over, what's at the edge?
Nothing. You get gaps.
When the camera turns, it reveals bits of the scene the GPU never drew.
So Frame Warp leaves small holes in the image.
Fill them badly, and you'd see smears and glitches.
NVIDIA's answer is what it calls a predictive rendering algorithm.
It looks at earlier frames. Their camera position, their colours, and their depth.
Then it paints in the missing pixels, so the holes disappear.
You get the newest camera angle, with no gaps.
Honestly? That fill-in step is the hard part.
It's probably a big reason this took so long.
NVIDIA first showed Reflex 2 in January twenty-twenty-five.
It only launched this week. That's nearly two years.
[CH6 4:54 The numbers]
So, does it work? Here are NVIDIA's own numbers.
Same test. The Finals, RTX fifty-seventy, four K, maxed out.
Reflex off: fifty milliseconds.
Reflex on: twenty-six.
Now add Frame Warp: thirteen milliseconds.
That's half again, and seventy-four percent lower than where you started.
And there's a second test that's even more interesting.
An RTX fifty-ninety, at ten-eighty p. About two hundred forty-six frames a second.
Here, the CPU is the bottleneck.
Plain Reflex can't help in that case. Latency stays at seventeen milliseconds.
But Frame Warp still pulls it under thirteen.
That's about twenty-one percent lower.
And the best news for your wallet?
It isn't just for new cards.
It works on every GeForce RTX graphics card, plus NVIDIA's RTX Spark systems.
Laptops and desktops.
It costs nothing extra. It comes in NVIDIA's latest Game Ready driver.
And The Finals itself is free to play.
Quick one. If you like seeing how tech really works, hit subscribe.
[CH7 6:05 Here's the catch]
Here's the catch.
Actually, there are three.
First, it only fixes camera movement.
Turning and aiming get faster. Your click to shoot doesn't.
Second, it doesn't work with DLSS Frame Generation yet.
So if you use frame generation for smoother motion, you'll have to pick one.
NVIDIA also says to stay above seventy frames a second for the best image.
And to leave your frame rate uncapped for the biggest savings.
Third, and this is the big one. It's in one game.
Just The Finals.
Valorant was promised back in January twenty-twenty-five. It isn't here yet.
NVIDIA says a public toolkit for game makers is coming soon.
There's no date.
And remember, every number we showed you today is NVIDIA's own test.
So treat them as a promise, until you see your own.
[CH8 7:02 Verdict: spec or wreck?]
[VERDICT]
So, by our score?
The idea is smart. It's free. And it runs on every RTX card.
But it's one game for now, and it only speeds up your aim.
Sixty out of a hundred.
It's a spec.
If you play fast shooters on an RTX card, turn it on.
Slower games, or love frame generation? You can skip it for now.
Be honest. Would you feel thirteen milliseconds of lag? Or is that just numbers?
Tell me in the comments.
