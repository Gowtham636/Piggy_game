// Every line in the game. Edit the words freely.
// Format: [speaker, face, text]. Speaker is 'piggy' or 'him'.
window.LINES = {
  // Story scenes, played in order
  l1_intro: [
    ['him', 'smile', 'Piggy! I hid some flowers in this garden for you.'],
    ['piggy', 'excited', 'For me?! Why are you all the way over there?'],
    ['him', 'kiss', 'Collect them all and the gate opens. Come get me.'],
    ['piggy', 'shy', 'Fine... but only because the flowers are cute.']
  ],
  l1_outro: [
    ['piggy', 'happy', 'All the flowers! Am I the best or what?'],
    ['him', 'shy', 'The best. The flowers look plain next to you.'],
    ['piggy', 'shy', 'Stoppp. What is next?']
  ],

  l2_intro: [
    ['him', 'smile', 'Welcome to my chocolate shop. One customer only.'],
    ['piggy', 'excited', 'CHOCOLATE?! All of it is mine, right?'],
    ['him', 'kiss', 'If you can catch it. Slide your finger to move.'],
    ['him', 'serious', 'And careful. I may have dropped some chilli and broccoli in there.'],
    ['piggy', 'angry', 'BROCCOLI?! Is this love or a crime?']
  ],
  l2_outro: [
    ['piggy', 'happy', 'My tummy is so happy right now.'],
    ['him', 'embarrassed', 'You ate all the stock. I am bankrupt.'],
    ['piggy', 'shy', 'Then pay me in hugs.'],
    ['him', 'shy', '...That I can afford.']
  ],

  // Reactions, one picked at random
  flower: [
    ['piggy', 'happy', 'Ooh, pretty!'],
    ['piggy', 'excited', 'Got one!'],
    ['him', 'smile', 'Look at you go.'],
    ['him', 'kiss', 'That one was blushing for you.'],
    ['piggy', 'happy', 'Mine now. Hehe.']
  ],
  gate: [
    ['him', 'smile', 'Gate is open. Come here, cutie.'],
    ['piggy', 'excited', 'The gate! I am coming!']
  ],
  sting: [
    ['piggy', 'crying', 'OW! That bee bit my cheek!'],
    ['piggy', 'angry', 'Excuse me, Mr. Bee?!'],
    ['him', 'surprised', 'Hey! Only I get to bite those cheeks.'],
    ['him', 'embarrassed', 'Wait for it to nap, Piggy...']
  ],
  bump: [
    ['piggy', 'angry', 'Who put a hedge here?!'],
    ['him', 'smile', 'The hedge did not move. You did.'],
    ['piggy', 'pouty', 'Hmph. Rude bush.']
  ],
  idle: [
    ['piggy', 'confused', 'Umm... which way was it?'],
    ['piggy', 'sleepy', 'Maybe one tiny nap first...'],
    ['him', 'serious', 'Piggy? I am still waiting over here.'],
    ['him', 'smile', 'Take your time. I am not going anywhere.']
  ],
  stage: [
    ['piggy', 'excited', 'Yay! Next one!'],
    ['him', 'shy', 'That was fast. Impressive.']
  ],
  fail: [
    ['him', 'smile', 'Aww, come here. Try once more?'],
    ['piggy', 'pouty', 'The bees are cheating.']
  ],
  choco: [
    ['piggy', 'happy', 'Mmm! So good.'],
    ['piggy', 'excited', 'Five in a row! Pro muncher!'],
    ['him', 'surprised', 'Where is it all going?!'],
    ['him', 'smile', 'Look at those happy cheeks.']
  ],
  heartchoco: [
    ['piggy', 'shy', 'A heart one! For me?'],
    ['him', 'kiss', 'That one has extra love in it.']
  ],
  yuck: [
    ['piggy', 'crying', 'SPICY! Water! My little water can!'],
    ['piggy', 'angry', 'Who put broccoli in my chocolate?!'],
    ['him', 'embarrassed', 'Oops. That one slipped.'],
    ['him', 'smile', 'Vegetables are good for you, Piggy.']
  ],
  miss: [
    ['piggy', 'pouty', 'My chocolate fell...'],
    ['him', 'serious', 'A moment of silence for that chocolate.'],
    ['piggy', 'confused', 'Throw it properly, mister!']
  ],
  splat: [
    ['him', 'smile', 'Aww. Come, I saved you more chocolate.'],
    ['piggy', 'pouty', 'You did that on purpose.']
  ],
  soon: [
    ['him', 'embarrassed', 'I am still building this one. Soon, promise.']
  ]
};
