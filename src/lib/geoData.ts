export interface GeoState {
  name: string;
  fact: string;
  districts: string[];
}

export interface GeoCountry {
  name: string;
  flag: string;
  states: GeoState[];
}

export const GEO_COUNTRIES: GeoCountry[] = [
  {
    name: "United States",
    flag: "🇺🇸",
    states: [
      {
        name: "California",
        fact: "Home to the tallest trees on Earth, the Coast Redwoods, and beautiful Yosemite National Park.",
        districts: ["Los Angeles", "San Francisco", "San Diego", "Sacramento", "San Jose", "Oakland", "Fresno", "Pasadena"]
      },
      {
        name: "Texas",
        fact: "Known as the Lone Star State, it is the second-largest US state by both land area and population.",
        districts: ["Houston", "Austin", "Dallas", "San Antonio", "El Paso", "Fort Worth", "Galveston", "Corpus Christi"]
      },
      {
        name: "Florida",
        fact: "The Sunshine State is home to the Everglades wetlands and is the lightning capital of the US.",
        districts: ["Miami", "Orlando", "Tampa", "Jacksonville", "Tallahassee", "Fort Lauderdale", "Key West", "St. Augustine"]
      },
      {
        name: "New York",
        fact: "Home to the famous Niagara Falls, Adirondack Mountains, and is known as the Empire State.",
        districts: ["Manhattan", "Brooklyn", "Queens", "Buffalo", "Rochester", "Syracuse", "Albany", "Ithaca"]
      },
      {
        name: "Hawaii",
        fact: "The only US state made entirely of volcanic islands, famous for surfing and warm tropical beaches.",
        districts: ["Honolulu", "Hilo", "Kailua", "Lahaina", "Kaneohe", "Kahului", "Lihue", "Waipahu"]
      },
      {
        name: "Colorado",
        fact: "Boasts the highest average elevation of any US state, famous for the majestic Rocky Mountains.",
        districts: ["Denver", "Colorado Springs", "Boulder", "Aurora", "Fort Collins", "Aspen", "Pueblo", "Vail"]
      },
      {
        name: "Alaska",
        fact: "By far the largest US state, famous for its cold glaciers, grizzly bears, and active volcanoes.",
        districts: ["Anchorage", "Juneau", "Fairbanks", "Nome", "Sitka", "Ketchikan", "Kodiak", "Barrow"]
      },
      {
        name: "Washington",
        fact: "Known as the Evergreen State, home to Mount Rainier and the rainiest temperate forests.",
        districts: ["Seattle", "Spokane", "Tacoma", "Bellevue", "Olympia", "Vancouver", "Everett", "Yakima"]
      }
    ]
  },
  {
    name: "India",
    flag: "🇮🇳",
    states: [
      {
        name: "Maharashtra",
        fact: "Home to Mumbai, the financial capital, and the spectacular ancient rock-cut Ajanta & Ellora caves.",
        districts: ["Mumbai", "Pune", "Nagpur", "Thane", "Nashik", "Aurangabad", "Solapur", "Amravati"]
      },
      {
        name: "Rajasthan",
        fact: "Famous for its magnificent royal palaces, the vast Thar Desert, and the beautiful pink city of Jaipur.",
        districts: ["Jaipur", "Jodhpur", "Udaipur", "Kota", "Ajmer", "Bikaner", "Jaisalmer", "Alwar"]
      },
      {
        name: "Karnataka",
        fact: "Known as India's high-tech center, famous for Mysore Palace and the ancient stone ruins of Hampi.",
        districts: ["Bengaluru", "Mysore", "Hubli", "Mangaluru", "Belagavi", "Davanagere", "Bellary", "Shimoga"]
      },
      {
        name: "Kerala",
        fact: "Called 'God's Own Country', famous for its gorgeous backwaters, coconut groves, and traditional houseboats.",
        districts: ["Thiruvananthapuram", "Kochi", "Kozhikode", "Thrissur", "Kollam", "Alappuzha", "Palakkad", "Kottayam"]
      },
      {
        name: "Tamil Nadu",
        fact: "Home to thousands of ancient Hindu temples, classical Bharatanatyam dance, and the long Marina Beach.",
        districts: ["Chennai", "Coimbatore", "Madurai", "Tiruchirappalli", "Salem", "Tirunelveli", "Erode", "Vellore"]
      },
      {
        name: "Punjab",
        fact: "Known as the land of five rivers, celebrated for its rich agriculture, delicious food, and the Golden Temple.",
        districts: ["Amritsar", "Ludhiana", "Jalandhar", "Patiala", "Bathinda", "Mohali", "Pathankot", "Hoshiarpur"]
      },
      {
        name: "Goa",
        fact: "India's smallest state by area, famous for its sandy white beaches, coconut trees, and historic Portuguese architecture.",
        districts: ["Panaji", "Margao", "Vasco da Gama", "Mapusa", "Ponda", "Calangute", "Colva", "Anjuna"]
      },
      {
        name: "Assam",
        fact: "Famous for its lush green tea gardens, rich silk, and the rare one-horned rhinoceros in Kaziranga National Park.",
        districts: ["Guwahati", "Dibrugarh", "Silchar", "Jorhat", "Tezpur", "Nagaon", "Tinsukia", "Sibsagar"]
      }
    ]
  },
  {
    name: "Canada",
    flag: "🇨🇦",
    states: [
      {
        name: "Ontario",
        fact: "Canada's most populous province, home to the capital Ottawa, Toronto, and Niagara Falls.",
        districts: ["Toronto", "Ottawa", "Mississauga", "Hamilton", "London", "Brampton", "Windsor", "Kingston"]
      },
      {
        name: "Quebec",
        fact: "The largest province by area and is predominantly French-speaking, famous for historic Quebec City.",
        districts: ["Montreal", "Quebec City", "Laval", "Gatineau", "Sherbrooke", "Trois-Rivieres", "Saguenay", "Levis"]
      },
      {
        name: "British Columbia",
        fact: "Known for its stunning Pacific coastline, majestic mountains, and temperate rainforests.",
        districts: ["Vancouver", "Victoria", "Kelowna", "Surrey", "Burnaby", "Richmond", "Nanaimo", "Kamloops"]
      },
      {
        name: "Alberta",
        fact: "Famous for its vast prairies, dinosaur fossil beds, and Banff National Park in the Rocky Mountains.",
        districts: ["Calgary", "Edmonton", "Red Deer", "Lethbridge", "Medicine Hat", "Banff", "Canmore", "Jasper"]
      }
    ]
  },
  {
    name: "Australia",
    flag: "🇦🇺",
    states: [
      {
        name: "New South Wales",
        fact: "Australia's most populous state, home to Sydney, the iconic Opera House, and the Blue Mountains.",
        districts: ["Sydney", "Newcastle", "Wollongong", "Byron Bay", "Bathurst", "Albury", "Coffs Harbour", "Tamworth"]
      },
      {
        name: "Victoria",
        fact: "The cultural hub of Australia, home to Melbourne and the scenic coastal Great Ocean Road.",
        districts: ["Melbourne", "Geelong", "Ballarat", "Bendigo", "Mildura", "Shepparton", "Warrnambool", "Wodonga"]
      },
      {
        name: "Queensland",
        fact: "Known as the Sunshine State, it is home to the world-famous Great Barrier Reef.",
        districts: ["Brisbane", "Gold Coast", "Cairns", "Townsville", "Toowoomba", "Mackay", "Rockhampton", "Noosa"]
      }
    ]
  },
  {
    name: "Japan",
    flag: "🇯🇵",
    states: [
      {
        name: "Tokyo",
        fact: "The ultra-modern capital, famous for historic shrines, neon-lit skyscrapers, and Shibuya Crossing.",
        districts: ["Shinjuku", "Shibuya", "Ginza", "Akihabara", "Roppongi", "Asakusa", "Harajuku", "Ueno"]
      },
      {
        name: "Osaka",
        fact: "Known as the nation's kitchen, famous for its street food like Takoyaki and the grand Osaka Castle.",
        districts: ["Umeda", "Namba", "Shinsaibashi", "Tennoji", "Dotonbori", "Sakai", "Suita", "Toyonaka"]
      },
      {
        name: "Kyoto",
        fact: "The ancient imperial capital, famous for thousands of classical Buddhist temples and beautiful gardens.",
        districts: ["Arashiyama", "Gion", "Fushimi", "Uji", "Kameoka", "Maizuru", "Miyazu", "Kyotango"]
      }
    ]
  },
  {
    name: "Germany",
    flag: "🇩🇪",
    states: [
      {
        name: "Bavaria",
        fact: "Germany's largest state, famous for the Alps, beautiful Neuschwanstein Castle, and Oktoberfest.",
        districts: ["Munich", "Nuremberg", "Augsburg", "Regensburg", "Wuerzburg", "Passau", "Bamberg", "Ingolstadt"]
      },
      {
        name: "Berlin",
        fact: "The capital city-state, known for its rich history, vibrant art scene, and the historic Brandenburg Gate.",
        districts: ["Mitte", "Kreuzberg", "Spandau", "Pankow", "Charlottenburg", "Neukoelln", "Schoeneberg", "Wedding"]
      }
    ]
  }
];

export const DECOY_STATES = [
  { name: "Paris", fact: "Paris is actually the capital city of France, not a state or district of either of your selected zones!" },
  { name: "London", fact: "London is the capital city of England and the UK, not a state or district of your chosen zone." },
  { name: "Pacific Ocean", fact: "The Pacific Ocean is the largest and deepest of Earth's oceanic divisions, not a state." },
  { name: "Mount Everest", fact: "Mount Everest is Earth's highest mountain above sea level, located in the Himalayas." },
  { name: "Sahara Desert", fact: "The Sahara is the largest hot desert in the world, stretching across North Africa." },
  { name: "Amazon River", fact: "The Amazon River is the largest river by discharge volume of water in the world." }
];

export const DECOY_DISTRICTS = [
  { name: "Atlantis", fact: "Atlantis is a fictional island mentioned in Plato's works, not a real district!" },
  { name: "The Moon", fact: "The Moon is Earth's only natural satellite, not a city or district!" },
  { name: "Greenland", fact: "Greenland is an island territory, not a local city or district of your selected state." },
  { name: "Antarctica", fact: "Antarctica is Earth's southernmost continent, not a city or district!" },
  { name: "Sahara", fact: "The Sahara is a hot desert, not a city or district!" }
];
