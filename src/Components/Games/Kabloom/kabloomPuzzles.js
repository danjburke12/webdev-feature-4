// Elements are listed in atomic-number order. Names and symbols share one ID.
const elements = `
H:Hydrogen He:Helium Li:Lithium Be:Beryllium B:Boron C:Carbon N:Nitrogen O:Oxygen F:Fluorine Ne:Neon
Na:Sodium Mg:Magnesium Al:Aluminium Si:Silicon P:Phosphorus S:Sulfur Cl:Chlorine Ar:Argon K:Potassium Ca:Calcium
Sc:Scandium Ti:Titanium V:Vanadium Cr:Chromium Mn:Manganese Fe:Iron Co:Cobalt Ni:Nickel Cu:Copper Zn:Zinc
Ga:Gallium Ge:Germanium As:Arsenic Se:Selenium Br:Bromine Kr:Krypton Rb:Rubidium Sr:Strontium Y:Yttrium Zr:Zirconium
Nb:Niobium Mo:Molybdenum Tc:Technetium Ru:Ruthenium Rh:Rhodium Pd:Palladium Ag:Silver Cd:Cadmium In:Indium Sn:Tin
Sb:Antimony Te:Tellurium I:Iodine Xe:Xenon Cs:Caesium Ba:Barium La:Lanthanum Ce:Cerium Pr:Praseodymium Nd:Neodymium
Pm:Promethium Sm:Samarium Eu:Europium Gd:Gadolinium Tb:Terbium Dy:Dysprosium Ho:Holmium Er:Erbium Tm:Thulium Yb:Ytterbium
Lu:Lutetium Hf:Hafnium Ta:Tantalum W:Tungsten Re:Rhenium Os:Osmium Ir:Iridium Pt:Platinum Au:Gold Hg:Mercury
Tl:Thallium Pb:Lead Bi:Bismuth Po:Polonium At:Astatine Rn:Radon Fr:Francium Ra:Radium Ac:Actinium Th:Thorium
Pa:Protactinium U:Uranium Np:Neptunium Pu:Plutonium Am:Americium Cm:Curium Bk:Berkelium Cf:Californium Es:Einsteinium Fm:Fermium
Md:Mendelevium No:Nobelium Lr:Lawrencium Rf:Rutherfordium Db:Dubnium Sg:Seaborgium Bh:Bohrium Hs:Hassium Mt:Meitnerium Ds:Darmstadtium
Rg:Roentgenium Cn:Copernicium Nh:Nihonium Fl:Flerovium Mc:Moscovium Lv:Livermorium Ts:Tennessine Og:Oganesson
`.trim().split(/\s+/).map((entry) => entry.split(":"));

const aliases = {
  Al: ["Aluminum"], Cs: ["Cesium"], S: ["Sulphur"], Hg: ["Quicksilver"], W: ["Wolfram"],
};
const gases = "H He N O F Ne Cl Ar Kr Xe Rn".split(" ");
const liquids = ["Br", "Hg"];
const nonMetalsAndMetalloids = "H He B C N O F Ne Si P S Cl Ar Ge As Se Br Kr Sb Te I Xe At Rn Ts Og".split(" ");
const latinSymbols = "Na K Fe Cu Ag Sn Sb Au Hg Pb".split(" ");
const round = (prompt, valid) => ({ prompt, valid });
const months = "January February March April May June July August September October November December".split(" ");
const planets = "Mercury Venus Earth Mars Jupiter Saturn Uranus Neptune".split(" ");
const nameBank = (names) => names.map((name) => ({ id: name, name, aliases: [] }));

function themedPuzzle(title, clues, aliasesByName = {}) {
  const names = [...new Set(clues.flatMap(([, answers]) => answers))];
  return {
    title,
    note: "This puzzle uses a curated answer list.",
    answers: names.map((name) => ({ id: name, name, aliases: aliasesByName[name] ?? [] })),
    rounds: clues.map(([prompt, answers]) => round(prompt, answers)),
  };
}

export const kabloomPuzzles = [
  {
    title: "Periodic Table",
    note: "Use chemical elements. Room temperature means 20 °C at standard pressure. Element symbols and alternate spellings count as the same answer.",
    answers: elements.map(([id, name]) => ({ id, name, aliases: [id, ...(aliases[id] ?? [])] })),
    rounds: [
      round("Name a metallic element.", elements.filter(([id]) => !nonMetalsAndMetalloids.includes(id)).map(([id]) => id)),
      round("Name an element ending in “ium”.", elements.filter(([, name]) => name.endsWith("ium")).map(([id]) => id)),
      round("Name an element that is solid at room temperature.", elements.slice(0, 99)
        .filter(([id]) => !gases.includes(id) && !liquids.includes(id)).map(([id]) => id)),
      round("Name an element whose symbol is just one letter.", elements.filter(([id]) => id.length === 1).map(([id]) => id)),
      round("Name an element that is a gas at room temperature.", gases),
      round("Name an element whose symbol comes from an old Latin name.", latinSymbols),
      round("Name an element that is liquid at room temperature.", liquids),
    ],
  },
  {
    title: "Around the Calendar",
    note: "Use the full English names of Gregorian calendar months.",
    answers: nameBank(months),
    rounds: [
      round("Name a month with 31 days.", ["January", "March", "May", "July", "August", "October", "December"]),
      round("Name a month in the first half of the year.", months.slice(0, 6)),
      round("Name a month whose name ends in “ber”.", months.slice(8)),
      round("Name a month with exactly four letters.", ["June", "July"]),
      round("Name a month that begins with “A”.", ["April", "August"]),
      round("Name a month that comes directly before November or December.", ["October", "November"]),
      round("Name one of the first two months of the year.", ["January", "February"]),
    ],
  },
  {
    title: "Planetary Ascent",
    note: "Use the names of the eight planets in our Solar System.",
    answers: nameBank(planets),
    rounds: [
      round("Name a planet beyond Earth's orbit.", planets.slice(3)),
      round("Name one of the four rocky planets.", planets.slice(0, 4)),
      round("Name a planet that has a ring system.", planets.slice(4)),
      round("Name one of the two ice giants.", ["Uranus", "Neptune"]),
      round("Name one of the next two planets outward from Jupiter.", ["Saturn", "Uranus"]),
      round("Name one of the two planets closest to the Sun.", ["Mercury", "Venus"]),
      round("Name a planet whose name begins with “M”.", ["Mercury", "Mars"]),
    ],
  },
  themedPuzzle("Celebrities", [
    ["Name a wrestler who became a movie star.", ["Dwayne Johnson", "John Cena", "Dave Bautista", "Hulk Hogan", "André the Giant"]],
    ["Name a celebrity whose first name is Taylor.", ["Taylor Swift", "Taylor Lautner", "Taylor Momsen", "Taylor Kitsch", "Taylor Schilling", "Taylor Russell"]],
    ["Name a performer in the Fast & Furious franchise, including spin-offs.", ["Vin Diesel", "Paul Walker", "Michelle Rodriguez", "Dwayne Johnson", "Jason Statham", "John Cena", "Ludacris", "Tyrese Gibson", "Sung Kang", "Jordana Brewster", "Charlize Theron", "Gal Gadot", "Kevin Hart", "Helen Mirren"]],
    ["Name a celebrity who has publicly dated Travis Kelce or Tom Holland.", ["Taylor Swift", "Zendaya"]],
    ["Name a performer who appeared in both the Jumanji and Fast & Furious franchises.", ["Dwayne Johnson", "Kevin Hart"]],
    ["Name an actor who played Chani or Paul Atreides in Denis Villeneuve’s Dune films.", ["Zendaya", "Timothée Chalamet"]],
    ["Name someone TIME named Person of the Year.", ["Taylor Swift", "Barack Obama", "Greta Thunberg", "Elon Musk", "Angela Merkel", "Pope Francis", "Joe Biden", "Kamala Harris", "Volodymyr Zelenskyy", "Donald Trump"]],
  ], { "Dwayne Johnson": ["The Rock", "Dwayne The Rock Johnson"], "Dave Bautista": ["Batista"] }),
  themedPuzzle("Countries", [
    ["Name a country where Spanish is an official language.", ["Argentina", "Bolivia", "Chile", "Colombia", "Costa Rica", "Cuba", "Dominican Republic", "Ecuador", "El Salvador", "Equatorial Guinea", "Guatemala", "Honduras", "Mexico", "Nicaragua", "Panama", "Paraguay", "Peru", "Spain", "Uruguay", "Venezuela"]],
    ["Name a country with at least one star on its national flag.", ["United States", "Liberia", "Malaysia", "Panama", "Chile", "Cuba", "Venezuela", "Honduras", "Brazil", "China", "Vietnam", "Australia", "New Zealand", "Morocco", "Somalia", "Turkey", "Israel", "Pakistan", "Tunisia", "Algeria", "Ghana", "Senegal", "Singapore", "Philippines", "Cabo Verde"]],
    ["Name a country that shares a land border with Mexico.", ["United States", "Guatemala", "Belize"]],
    ["Name a country where the U.S. dollar is an official currency.", ["United States", "Ecuador", "El Salvador", "Panama", "Timor-Leste", "Marshall Islands", "Micronesia", "Palau"]],
    ["Name a country with red and white stripes and a blue upper-left corner on its national flag.", ["United States", "Liberia", "Malaysia"]],
    ["Name a country that uses miles on most road distance signs.", ["United States", "United Kingdom"]],
    ["Name a country that shares a land border with Guatemala.", ["Mexico", "Belize", "Honduras", "El Salvador"]],
  ], {
    "United States": ["USA", "US", "U.S.", "U.S.A.", "United States of America"],
    "United Kingdom": ["UK", "U.K."], "Timor-Leste": ["East Timor"],
    "Micronesia": ["Federated States of Micronesia"], "Turkey": ["Türkiye"], "Cabo Verde": ["Cape Verde"],
  }),
  themedPuzzle("Television", [
    ["Name an animated series about a family.", ["The Simpsons", "Family Guy", "Bob’s Burgers", "The Flintstones", "The Jetsons", "Bluey", "The Loud House", "American Dad!", "King of the Hill"]],
    ["Name a series where hundreds of players compete for a large cash prize.", ["Squid Game", "Squid Game: The Challenge", "Beast Games"]],
    ["Name a series about a zombie apocalypse.", ["The Walking Dead", "Fear the Walking Dead", "All of Us Are Dead", "Black Summer", "Z Nation", "The Last of Us"]],
    ["Name an animated series set primarily underwater.", ["SpongeBob SquarePants", "Kamp Koral", "Bubble Guppies", "Fish Hooks", "The Deep", "Octonauts", "Snorks"]],
    ["Name a TV series adapted from a video game.", ["The Last of Us", "Fallout", "Arcane", "Castlevania", "Halo", "Twisted Metal", "Cyberpunk: Edgerunners", "Pokémon", "Sonic Prime"]],
    ["Name a series known for masked characters wearing jumpsuits.", ["Squid Game", "Money Heist"]],
    ["Name a cartoon with a bright yellow lead character.", ["The Simpsons", "SpongeBob SquarePants", "Pokémon", "Kamp Koral"]],
  ], { "SpongeBob SquarePants": ["SpongeBob"], "Money Heist": ["La casa de papel"], "The Walking Dead": ["TWD"], "Squid Game: The Challenge": ["Squid Game The Challenge"] }),
  themedPuzzle("Rulers of History", [
    ["Name a leader of ancient Rome.", ["Julius Caesar", "Augustus", "Mark Antony", "Nero", "Hadrian", "Trajan", "Marcus Aurelius", "Constantine the Great", "Tiberius", "Caligula", "Claudius", "Vespasian", "Titus"]],
    ["Name a ruler historically known as “the Great”.", ["Alexander the Great", "Catherine the Great", "Peter the Great", "Constantine the Great", "Alfred the Great", "Cyrus the Great", "Darius the Great", "Ramses II", "Frederick the Great", "Herod the Great"]],
    ["Name a pharaoh or queen who ruled ancient Egypt.", ["Cleopatra VII", "Hatshepsut", "Tutankhamun", "Ramses II", "Akhenaten", "Thutmose III", "Khufu", "Ptolemy I", "Ptolemy XIII", "Ptolemy XV", "Sobekneferu"]],
    ["Name a queen regnant from history.", ["Cleopatra VII", "Hatshepsut", "Catherine the Great", "Elizabeth I", "Elizabeth II", "Queen Victoria", "Mary I", "Mary, Queen of Scots", "Isabella I of Castile", "Queen Anne", "Sobekneferu"]],
    ["Name a Roman leader who was romantically involved with Cleopatra VII.", ["Julius Caesar", "Mark Antony"]],
    ["Name a pharaoh from Egypt’s Macedonian Greek Ptolemaic dynasty.", ["Cleopatra VII", "Ptolemy I", "Ptolemy XIII", "Ptolemy XV"]],
    ["Name a Roman leader after whom a month is named.", ["Julius Caesar", "Augustus"]],
  ], {
    "Cleopatra VII": ["Cleopatra"], "Mark Antony": ["Marcus Antonius"],
    "Augustus": ["Octavian", "Caesar Augustus", "Augustus Caesar"], "Julius Caesar": ["Gaius Julius Caesar"],
    "Ramses II": ["Ramesses II", "Rameses II", "Ramesses the Great"], "Ptolemy I": ["Ptolemy I Soter"],
    "Ptolemy XV": ["Caesarion"], "Tutankhamun": ["King Tut", "Tutankhamen"],
  }),
  themedPuzzle("At the Movies", [
    ["Name a film with a lion as a central character.", ["The Lion King", "The Lion King II: Simba’s Pride", "Mufasa: The Lion King", "The Chronicles of Narnia: The Lion, the Witch and the Wardrobe", "Madagascar", "Madagascar: Escape 2 Africa", "Madagascar 3: Europe’s Most Wanted", "The Wizard of Oz", "The Wild"]],
    ["Name a film starring Leonardo DiCaprio.", ["Titanic", "Revolutionary Road", "Inception", "The Revenant", "The Departed", "Catch Me If You Can", "The Aviator", "Shutter Island", "The Wolf of Wall Street", "Romeo + Juliet", "The Great Gatsby", "Once Upon a Time in Hollywood", "Killers of the Flower Moon", "Django Unchained", "Blood Diamond"]],
    ["Name a Disney animated feature originally released in the 1990s.", ["The Lion King", "Aladdin", "Beauty and the Beast", "Mulan", "Pocahontas", "Hercules", "Tarzan", "The Hunchback of Notre Dame", "A Goofy Movie", "The Rescuers Down Under"]],
    ["Name a film that grossed over one billion U.S. dollars worldwide.", ["Titanic", "The Lion King", "Aladdin", "Avatar", "Avatar: The Way of Water", "Avengers: Endgame", "Avengers: Infinity War", "Jurassic Park", "Jurassic World", "Frozen", "Frozen II", "Barbie", "The Lord of the Rings: The Return of the King", "Beauty and the Beast", "The Dark Knight", "The Dark Knight Rises", "Spider-Man: No Way Home", "Star Wars: The Force Awakens", "Inside Out 2"]],
    ["Name a film that won 11 Oscars.", ["Titanic", "Ben-Hur", "The Lord of the Rings: The Return of the King"]],
    ["Name a film starring both Kate Winslet and Leonardo DiCaprio.", ["Titanic", "Revolutionary Road"]],
    ["Name a Disney animated film that received a theatrical remake in 2019.", ["The Lion King", "Aladdin", "Dumbo"]],
  ], {
    "Ben-Hur": ["Ben Hur"], "The Lord of the Rings: The Return of the King": ["The Return of the King", "Return of the King"],
    "The Chronicles of Narnia: The Lion, the Witch and the Wardrobe": ["The Lion, the Witch and the Wardrobe"],
    "The Lion King": ["Lion King", "The Lion King 1994", "The Lion King 2019"],
  }),
];
