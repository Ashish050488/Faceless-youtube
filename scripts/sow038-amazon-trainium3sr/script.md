# sow038 — Amazon Trainium3SR: the two-chip AI trick (LONG, ~8 min)
[CH1 0:00 Why AI types one word at a time]
You ask an AI a question. And then you wait… while it types, piece by piece.
Ever wondered why?
Amazon just built a chip for exactly that moment. It's called Trainium three S R.
And Amazon says it can push out up to twenty-two hundred tokens a second.
That's nearly five times faster than before.
So today, let's open it up. How does it actually work?
Why did Amazon split the job across two chips?
And is the big number real? Spec, or wreck?
Let's go.
[CH2 0:37 Two jobs inside every answer]
Okay, so first. When you send a prompt, the AI does two different jobs.
Job one is reading. Engineers call it prefill.
The model takes in your whole prompt at once.
Every word you typed. Every file you pasted in.
All of it goes through the model in one big go.
That's a huge pile of math, done all in parallel. Chips are great at that.
Job two is writing. That's called decode.
And here's the twist. Decode makes one token at a time.
A token is a small chunk of text. Often a word, sometimes part of one.
Token one, then token two, then token three.
Each new token depends on the one before it.
So you can't do them all at once. You have to wait in line.
That's why you see the answer appear, bit by bit.
It's not a fancy animation. It's really being written that way.
[CH3 1:42 The real bottleneck: memory]
Now, you'd think the slow part is the math, right?
Not so fast.
For every single token, the chip pulls the model's data from memory.
The weights, the keys, the values. Again, and again, and again.
NVIDIA's own engineers put it plainly.
In decode, moving data from memory sets the speed. Not the math.
They call it memory-bound.
So picture this. A super fast chef… with a fridge across the room.
For every ingredient, the chef walks to the fridge and back.
That's decode.
On today's AI chips, that fridge is called H B M. High-bandwidth memory.
Amazon's Trainium three has a hundred and forty-four gigabytes of it.
And it moves four point nine terabytes a second.
That's a lot. But for decode, it's still the bottleneck.
Amazon says so itself.
And it's not a small chip, either.
Amazon packs up to a hundred and forty-four of them into one server.
Together, that's up to three hundred and sixty-two petaflops.
That's measured in F P eight, a low-precision number format AI uses.
Still. Even all that power waits on the fridge.
[CH4 3:02 Amazon's trick: split the answer in two]
So here's what Amazon did. It split the job in two.
Two chips. One fast network between them. One software kit.
Chip one is Trainium three.
It's the heavy lifter. It handles prefill, the reading part.
Chip two is brand new. It's built on S RAM.
S RAM is a much faster kind of memory.
This chip has one job: decode. The writing part.
Amazon says it largely removes the memory bottleneck.
So your prompt goes into Trainium three.
Then the answer gets handed over… and the S RAM chip types it out.
Back to our chef? The fridge just moved right next to the stove.
Hmm, so what's actually new?
A whole separate chip, built only for the writing part.
[CH5 3:54 The numbers]
Now, the numbers. And this matters, so let's be precise.
Amazon tested it with Ergo, its own new AI model.
Ergo is huge. About a trillion parameters.
On Trainium three alone, Ergo runs at more than four hundred tokens a second.
On Trainium three plus the new S RAM chip?
Up to twenty-two hundred tokens a second.
That's nearly five times faster.
Why would you care about speed this much?
Because AI agents don't ask one question. They ask hundreds.
An agent plans a step and calls the model. Then it reads the result, and calls it again.
Every one of those calls waits on decode.
So five times faster typing isn't just nice. It stacks up, call after call.
Fair. Faster typing really does add up.
Quick one. If you like seeing how this stuff really works, subscribe. One honest verdict, every time.
[CH6 4:56 Who runs on Trainium]
So who actually uses these chips?
Amazon lists Anthropic and OpenAI as Trainium customers.
And OpenAI has committed to about two gigawatts of Trainium capacity.
And there's more coming.
Trainium four was first promised at six times the compute of Trainium three.
Now Amazon says ten times.
That's a big jump, in one year.
Plus five times the memory bandwidth, and twice the memory.
That's due in the second half of twenty twenty-seven.
[CH7 5:27 Here's the catch]
Sounds great, right?
Here's the catch.
You can't buy this chip.
It lives inside Amazon's cloud, and you rent it.
And right now, Trainium three S R is only in limited preview.
Amazon says more capacity comes over the next few months. No firm date.
There's no public price yet, either.
Then look at that big number.
Twenty-two hundred tokens a second is "up to".
It's on Amazon's own model, measured by Amazon.
No independent test exists yet.
So it's a promise for now. Not a proven result.
Will other models get the same boost?
Amazon says it'll tune more models for it, including partners' models.
But we haven't seen those numbers yet.
[CH8 6:16 Verdict: spec or wreck?]
[VERDICT]
So, by our score?
The idea is clever. Splitting the answer across two chips makes real sense.
But no price, no independent test, and almost nobody can use it yet.
Forty-eight out of a hundred.
It's a wreck. For now.
If you build AI agents on Amazon's cloud, it's worth watching closely.
If you just want faster AI answers today, it's not for you yet.
Be honest. Would you even notice an AI that types five times faster?
Tell me in the comments.
