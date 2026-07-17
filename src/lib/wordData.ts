export interface WordBlock {
  name: string;
  fact: string;
}

export const WORD_CATEGORIES_DATA: Record<string, WordBlock[]> = {
  animals: [
    { name: "Lion", fact: "Lions are the only cats that live in groups, called prides, which can have up to 40 lions!" },
    { name: "Tiger", fact: "Tigers are excellent swimmers and have striped skin, not just striped fur!" },
    { name: "Koala", fact: "Koalas sleep up to 20 hours a day because of their low-energy eucalyptus diet." },
    { name: "Panda", fact: "Giant pandas spend about 12 hours a day eating bamboo to meet their daily nutritional needs." },
    { name: "Elephant", fact: "Elephants are the largest land animals and can communicate using low-frequency rumbles." },
    { name: "Monkey", fact: "Monkeys can use tools, solve puzzles, and have unique fingerprints just like humans!" },
    { name: "Giraffe", fact: "Giraffes are the tallest mammals on Earth, and even their tongues can grow up to 21 inches long." },
    { name: "Kangaroo", fact: "Kangaroos use their powerful hind legs and large tails to hop at speeds over 30 mph." },
    { name: "Cheetah", fact: "Cheetahs are the fastest land animals, capable of running up to 70 miles per hour." },
    { name: "Dolphin", fact: "Dolphins are highly intelligent marine mammals that sleep with one eye open to watch for predators." }
  ],
  birds: [
    { name: "Eagle", fact: "Eagles have incredible eyesight, allowing them to spot prey from over two miles away." },
    { name: "Owl", fact: "Owls can turn their heads almost all the way around—up to 270 degrees!" },
    { name: "Penguin", fact: "Penguins are flightless birds that are fantastic swimmers and spend most of their lives at sea." },
    { name: "Parrot", fact: "Parrots are highly intelligent birds known for their ability to mimic human speech and solve puzzles." },
    { name: "Flamingo", fact: "Flamingos get their beautiful pink color from eating shrimp and algae containing special pigments." },
    { name: "Peacock", fact: "Male peacocks show off their colorful, glittering train of feathers to attract mates." },
    { name: "Hummingbird", fact: "Hummingbirds are the only birds that can fly backwards and even upside down!" },
    { name: "Falcon", fact: "The Peregrine Falcon is the fastest bird, diving at speeds of over 200 miles per hour." }
  ],
  fruits: [
    { name: "Apple", fact: "Apples float in water because about 25% of their volume is actually pockets of air!" },
    { name: "Banana", fact: "Bananas are botanically classified as berries, and they grow pointing upwards towards the sun." },
    { name: "Mango", fact: "Mangoes are known as the 'king of fruits' and have been cultivated for over 4,000 years." },
    { name: "Orange", fact: "Oranges are high in Vitamin C and are actually modified berries called hesperidiums." },
    { name: "Grape", fact: "Grapes are dried to make raisins, and they have been grown for thousands of years." },
    { name: "Strawberry", fact: "Strawberries are the only fruit that wear their seeds on the outside—about 200 of them!" },
    { name: "Pineapple", fact: "A pineapple is not a single fruit, but a group of berries that have fused together." },
    { name: "Watermelon", fact: "Watermelons are 92% water and are actually related to cucumbers, pumpkins, and squash." }
  ],
  vegetables: [
    { name: "Carrot", fact: "Carrots were originally purple or yellow; orange carrots were bred much later in the 17th century." },
    { name: "Broccoli", fact: "Broccoli is actually made of tiny, unopened flower buds clustered tightly together." },
    { name: "Potato", fact: "Potatoes were the first vegetable to be successfully grown in outer space, aboard Space Shuttle Columbia!" },
    { name: "Tomato", fact: "Tomatoes are botanically fruits, but are culinary vegetables and rich in the antioxidant lycopene." },
    { name: "Cucumber", fact: "Cucumbers are 95% water and can keep your body refreshed and hydrated." },
    { name: "Spinach", fact: "Spinach is packed with iron and calcium, which are essential for strong muscles and bones." },
    { name: "Pumpkin", fact: "Pumpkins are 90% water and are a member of the gourd family, which includes squash." }
  ],
  sports: [
    { name: "Soccer", fact: "Soccer is the most popular sport in the world, played by over 250 million players globally." },
    { name: "Tennis", fact: "Tennis was originally played with bare hands instead of rackets in 12th-century France!" },
    { name: "Basketball", fact: "Basketball was invented in 1891 using a soccer ball and two peach baskets as hoops." },
    { name: "Baseball", fact: "Baseball is known as America's pastime and has been played professionally since the 19th century." },
    { name: "Cricket", fact: "Cricket matches can last anywhere from a few hours to five full days!" },
    { name: "Swimming", fact: "Swimming is a full-body workout that engages almost all of your major muscle groups." },
    { name: "Golf", fact: "Golf is the only sport that has ever been played on the Moon, by astronaut Alan Shepard in 1971!" }
  ],
  science: [
    { name: "Atom", fact: "Atoms are the basic building blocks of all matter, and they are mostly empty space!" },
    { name: "Gravity", fact: "Gravity is the invisible force that pulls objects toward each other and keeps us grounded." },
    { name: "Energy", fact: "Energy cannot be created or destroyed, only transformed from one form to another." },
    { name: "Planet", fact: "There are eight official planets in our Solar System, with Jupiter being the largest." },
    { name: "Magnet", fact: "Magnets produce invisible magnetic fields that can attract metals like iron, nickel, and cobalt." },
    { name: "Electricity", fact: "Electricity is the flow of tiny particles called electrons through a conductor." },
    { name: "Fossil", fact: "Fossils are the preserved remains or traces of ancient organisms that lived millions of years ago." }
  ],
  insects: [
    { name: "Ant", fact: "Ants can lift objects up to 50 times their own body weight!" },
    { name: "Bee", fact: "Bees communicate with each other by performing a special 'waggle dance' to point out flowers." },
    { name: "Butterfly", fact: "Butterflies taste their food using sensory receptors located on their feet!" },
    { name: "Beetle", fact: "Beetles make up about 25% of all known animal species on Earth!" },
    { name: "Dragonfly", fact: "Dragonflies are expert fliers that can fly backwards, hover, and reach speeds of 30 mph." },
    { name: "Ladybug", fact: "A single ladybug can eat up to 5,000 aphids in its lifetime, helping farmers protect crops!" }
  ],
  colors: [
    { name: "Red", fact: "Red is the first color a human baby is able to see as their vision develops." },
    { name: "Blue", fact: "Blue is the most popular favorite color in the world, often associated with calm and peace." },
    { name: "Yellow", fact: "Yellow is the most visible color from a distance, which is why school buses and taxis use it." },
    { name: "Green", fact: "Green is the color of chlorophyll, the pigment that plants use to turn sunlight into food." },
    { name: "Purple", fact: "Purple was historically extremely rare and expensive, so it became the color of royalty." },
    { name: "Orange", fact: "The color orange was named after the fruit orange; before that, it was called 'yellow-red'!" }
  ],
  flowers: [
    { name: "Rose", fact: "Roses are related to apples, cherries, peaches, and plums!" },
    { name: "Sunflower", fact: "Sunflowers track the sun across the sky every day in a behavior called heliotropism." },
    { name: "Tulip", fact: "Tulips were once so valuable in the 17th century that they cost more than some houses!" },
    { name: "Daisy", fact: "Daisies are found everywhere on Earth except Antarctica, representing cheerfulness." },
    { name: "Orchid", fact: "Or orchids are one of the largest families of plants, with over 25,000 species!" },
    { name: "Lotus", fact: "Lotus flowers can survive in muddy water and bloom cleanly, symbolizing purity." }
  ],
  "musical instruments": [
    { name: "Guitar", fact: "The oldest acoustic-like stringed instruments are over 3,000 years old!" },
    { name: "Piano", fact: "A standard piano has 88 keys and over 200 strings under immense tension." },
    { name: "Violin", fact: "Violin bows are traditionally made using real hair from horse tails!" },
    { name: "Flute", fact: "Flutes are some of the earliest known musical instruments, dating back over 35,000 years." },
    { name: "Drum", fact: "Drums are percussion instruments that can transmit rhythmic signals over long distances." },
    { name: "Trumpet", fact: "Early trumpets were made of shells, animal horns, or wood and used as signaling devices." }
  ],
  "programming languages": [
    { name: "Python", fact: "Python was named after the British comedy group 'Monty Python', not the snake!" },
    { name: "Java", fact: "Java was originally named Oak after an oak tree outside the developer's window." },
    { name: "JavaScript", fact: "JavaScript was created in just 10 days in May 1995 by Brendan Eich." },
    { name: "CPlusPlus", fact: "C++ is an extension of the C language, adding object-oriented features." },
    { name: "TypeScript", fact: "TypeScript is a typed superset of JavaScript developed and maintained by Microsoft." },
    { name: "Swift", fact: "Swift was developed by Apple to replace Objective-C for iOS and macOS development." },
    { name: "Rust", fact: "Rust has been voted the most loved programming language by developers for several years." },
    { name: "Ruby", fact: "Ruby was designed in Japan in the mid-1990s as a high-level, human-friendly language." }
  ],
  "chemical elements": [
    { name: "Hydrogen", fact: "Hydrogen is the most abundant chemical element in the universe, making up 75% of all baryonic mass." },
    { name: "Helium", fact: "Helium is lighter than air and is the only element that cannot be solidified by cooling alone." },
    { name: "Lithium", fact: "Lithium is the lightest of all metals and can easily float on water." },
    { name: "Carbon", fact: "Carbon is the basis for all known organic life and can form both soft graphite and hard diamonds!" },
    { name: "Oxygen", fact: "Oxygen makes up about 21% of Earth's atmosphere and is highly reactive with other elements." },
    { name: "Gold", fact: "Gold is extremely malleable; a single ounce of gold can be beaten into a sheet of 300 square feet." },
    { name: "Iron", fact: "Iron is the most common element on Earth by mass, forming much of Earth's outer and inner core." },
    { name: "Sodium", fact: "Sodium is a highly reactive metal that explodes when it comes into contact with water!" }
  ]
};

export const FALLBACK_WORD_BLOCKS: WordBlock[] = [
  { name: "Computer", fact: "The first mechanical computer, created by Charles Babbage in 1822, didn't look like modern ones!" },
  { name: "Robot", fact: "The word 'robot' comes from the Czech word 'robota', which means forced labor or work." },
  { name: "Star", fact: "Stars are giant balls of hot gas, mostly hydrogen and helium, held together by gravity." },
  { name: "Rocket", fact: "Rockets need to travel at 17,500 miles per hour to get into Earth's orbit!" },
  { name: "Ocean", fact: "Over 70 percent of the Earth's surface is covered by oceans, containing 97 percent of Earth's water." },
  { name: "Forest", fact: "Forests cover about 31 percent of the world's land area and produce oxygen we breathe." },
  { name: "Mountain", fact: "Mount Everest is the highest mountain above sea level, reaching 29,029 feet into the sky!" },
  { name: "Book", fact: "The world's oldest known printed book was published in China in the year 868 AD!" },
  { name: "Sun", fact: "The Sun is so massive that it accounts for 99.86% of the total mass in our Solar System." },
  { name: "River", fact: "The Nile River is widely considered the longest river in the world, stretching over 4,130 miles!" }
];

export const DECOY_WORDS: WordBlock[] = [
  { name: "Table", fact: "A flat-topped piece of furniture. Placing this will pass your turn!" },
  { name: "Spoon", fact: "An utensil used for eating. Placing this will pass your turn!" },
  { name: "Clock", fact: "An instrument for measuring time. Placing this will pass your turn!" },
  { name: "Paper", fact: "A thin material manufactured from wood pulp. Placing this will pass your turn!" }
];
