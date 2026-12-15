// Movie catalog & theater data for CineVerse 3D (December 2026)

window.CINEVERSE_DATA = {
  cities: [
    {
      name: "Mumbai",
      theaters: [
        { name: "PVR ICON: Phoenix Palladium", area: "Lower Parel", audi: "Audi 1 • Laser IMAX" },
        { name: "INOX Megaplex: Inorbit Mall", area: "Malad West", audi: "Audi 4 • 4DX Motion" },
        { name: "Cinepolis: Nexus Seawoods", area: "Navi Mumbai", audi: "Audi 2 • Dolby Atmos" }
      ]
    },
    {
      name: "Delhi NCR",
      theaters: [
        { name: "PVR Director's Cut: Ambience", area: "Vasant Kunj", audi: "Audi 1 • Luxe IMAX" },
        { name: "INOX Insignia: Nehru Place", area: "South Delhi", audi: "Audi 3 • Dolby Atmos" },
        { name: "Cinepolis: DLF Avenue", area: "Saket", audi: "Audi 2 • 4DX" }
      ]
    },
    {
      name: "Bengaluru",
      theaters: [
        { name: "PVR Superplex: Forum Rex", area: "Brigade Road", audi: "Audi 1 • IMAX Laser" },
        { name: "INOX: Mantri Square", area: "Malleshwaram", audi: "Audi 5 • Dolby Atmos" },
        { name: "Cinepolis: Orion Mall", area: "Rajajinagar", audi: "Audi 3 • 4DX" }
      ]
    },
    {
      name: "Hyderabad",
      theaters: [
        { name: "AMB Cinemas: Gachibowli", area: "Kondapur", audi: "Screen 1 • Laser Atmos" },
        { name: "Prasads Multiplex: Large Screen", area: "Necklace Road", audi: "PCX Giant Screen" },
        { name: "PVR ICON: Hitech City", area: "Madhapur", audi: "Audi 2 • 4DX" }
      ]
    },
    {
      name: "Chennai",
      theaters: [
        { name: "SPI Palazzo: The Forum Vijaya", area: "Vadapalani", audi: "IMAX Screen 1" },
        { name: "PVR Sathyam Cinemas", area: "Royapettah", audi: "Main Audi • Atmos" },
        { name: "INOX: Phoenix Marketcity", area: "Velachery", audi: "Audi 3 • 4DX" }
      ]
    }
  ],

  dates: [
    { id: "2026-12-13", day: "SUN", date: "13", month: "DEC", label: "Today" },
    { id: "2026-12-14", day: "MON", date: "14", month: "DEC", label: "Tomorrow" },
    { id: "2026-12-15", day: "TUE", date: "15", month: "DEC", label: "Dec 15" },
    { id: "2026-12-16", day: "WED", date: "16", month: "DEC", label: "Dec 16" },
    { id: "2026-12-17", day: "THU", date: "17", month: "DEC", label: "Dec 17" }
  ],

  nowShowing: [
    {
      id: "ramayana",
      title: "Ramayana: Rise of a Legend",
      tagline: "The immortal epic reborn for the IMAX 3D era.",
      poster: "assets/posters/ramayana.jpg?v=2",
      languages: ["Hindi", "Pan-India"],
      filterLanguages: ["Hindi", "Pan-India", "Tamil"],
      genres: ["Action", "Mythology"],
      formats: ["IMAX 3D", "3D", "2D"],
      rating: "9.4",
      votes: "248K",
      certificate: "UA 13+",
      duration: "2h 58m",
      releaseDate: "Now Showing",
      accent: "#F5C518",
      director: "Nitesh Tiwari",
      cast: ["Ranbir Kapoor", "Sai Pallavi", "Yash", "Sunny Deol", "Ravi Dubey", "Arun Govil"],
      synopsis:
        "Witness the monumental origin of duty, sacrifice, and celestial warfare. Filmed natively for IMAX 3D with sweeping visual grandeur, Ramayana: Rise of a Legend brings ancient kingdoms, mythic Astra duels, and timeless devotion to breathtaking cinematic scale."
    },
    {
      id: "dhurandhar",
      title: "Dhurandhar: The Revenge",
      tagline: "No aliases. No extraction. Only reckoning.",
      poster: "assets/posters/dhurandhar.jpg?v=2",
      languages: ["Hindi"],
      filterLanguages: ["Hindi"],
      genres: ["Action", "Spy Thriller"],
      formats: ["2D", "IMAX"],
      rating: "9.1",
      votes: "184K",
      certificate: "UA 16+",
      duration: "2h 44m",
      releaseDate: "Now Showing",
      accent: "#E50914",
      director: "Aditya Dhar",
      cast: ["Ranveer Singh", "Arjun Rampal", "Sanjay Dutt", "R. Madhavan", "Sara Arjun"],
      synopsis:
        "After a covert operation collapses behind enemy lines, a disavowed intelligence operative returns from the shadows to dismantle a global syndicate piece by piece in a relentless, razor-sharp espionage thriller."
    },
    {
      id: "maatrubhumi",
      title: "Maatrubhumi: May War Rest in Peace",
      tagline: "Courage carved into the snow. Silence earned in blood.",
      poster: "assets/posters/maatrubhumi.jpg",
      languages: ["Hindi"],
      filterLanguages: ["Hindi"],
      genres: ["Action", "War Drama"],
      formats: ["2D"],
      rating: "8.9",
      votes: "92K",
      certificate: "UA 13+",
      duration: "2h 26m",
      releaseDate: "Now Showing",
      accent: "#F59E0B",
      director: "Apoorva Lakhia",
      cast: ["Salman Khan", "Chitrangada Singh", "Anoop Bikram Shahi", "Prashant Tamang", "Ankur Bhatia"],
      synopsis:
        "Directed by Apoorva Lakhia, Maatrubhumi: May War Rest in Peace chronicles the indomitable valour of Colonel B. Santosh Babu and his regiment standing firm across frozen Himalayan frontiers."
    },
    {
      id: "eetha",
      title: "Eetha",
      tagline: "Her voice echoed further than the spotlight ever reached.",
      poster: "assets/posters/eetha.jpg?v=2",
      languages: ["Hindi"],
      filterLanguages: ["Hindi"],
      genres: ["Biographical Drama"],
      formats: ["2D"],
      rating: "8.8",
      votes: "61K",
      certificate: "U",
      duration: "2h 18m",
      releaseDate: "Now Showing",
      accent: "#F5C518",
      director: "Laxman Utekar",
      cast: ["Shraddha Kapoor", "Randeep Hooda", "Mohammed Zeeshan Ayyub", "Nana Patekar", "Siddharth Jadhav"],
      synopsis:
        "Inspired by the extraordinary true journey of a rural folk artist who challenged convention and transformed regional stage culture into a national movement, Eetha is an intimate portrait of resilience and artistry."
    },
    {
      id: "jailer-2",
      title: "Jailer 2",
      tagline: "Retirement was just the intermission.",
      poster: "assets/posters/jailer2.jpg",
      languages: ["Tamil", "Hindi"],
      filterLanguages: ["Tamil", "Hindi"],
      genres: ["Action", "Thriller"],
      formats: ["2D", "4DX"],
      rating: "9.0",
      votes: "215K",
      certificate: "UA 16+",
      duration: "2h 39m",
      releaseDate: "Now Showing",
      accent: "#F5C518",
      director: "Nelson Dilipkumar",
      cast: ["Rajinikanth", "S. J. Suryah", "Vidya Balan", "Mithun Chakraborty", "Ramya Krishnan", "Yogi Babu"],
      synopsis:
        "Muthuvel Pandian steps back into the storm when an international art-and-arms cartel threatens everything he rebuilt. Armed with razor-dry wit and ruthless precision, the Jailer rewrites the rules in 4DX."
    },
    {
      id: "spiderman-bnd",
      title: "Spider-Man: Brand New Day",
      tagline: "New city. New shadows. Same responsibility.",
      poster: "assets/posters/spiderman.jpg?v=2",
      languages: ["English", "Hindi"],
      filterLanguages: ["English", "Hindi"],
      genres: ["Superhero", "Sci-Fi"],
      formats: ["IMAX 3D", "3D", "2D"],
      rating: "9.2",
      votes: "312K",
      certificate: "UA 13+",
      duration: "2h 31m",
      releaseDate: "Now Showing",
      accent: "#E50914",
      director: "Destin Daniel Cretton",
      cast: ["Tom Holland", "Zendaya", "Sadie Sink", "Jon Bernthal", "Mark Ruffalo", "Jacob Batalon"],
      synopsis:
        "With nobody remembering Peter Parker's name, Spider-Man swings into a gritty new chapter in New York as rogue quantum tech falls into street-level hands—forcing him to forge uneasy alliances alone."
    }
  ],

  comingSoon: [
    {
      id: "avengers-doomsday",
      title: "Avengers: Doomsday",
      tagline: "Every timeline converges on one throne.",
      poster: "assets/posters/avengers-doomsday.jpg?v=2",
      languages: ["English", "Hindi"],
      filterLanguages: ["English", "Hindi"],
      genres: ["Superhero", "Action"],
      formats: ["IMAX 3D", "3D", "2D"],
      rating: "9.6",
      votes: "490K Interested",
      certificate: "UA 13+",
      duration: "3h 04m",
      releaseDate: "18 Dec 2026",
      accent: "#22C55E",
      director: "Anthony & Joe Russo",
      cast: ["Robert Downey Jr.", "Pedro Pascal", "Chris Hemsworth", "Vanessa Kirby", "Anthony Mackie", "Chris Evans"],
      synopsis:
        "When multiversal incursions threaten to collapse reality into Battleworld, Earth's remaining heroes must unite against Victor Von Doom—an intellect unmatched across every universe."
    },
    {
      id: "dune-part-three",
      title: "Dune: Part Three",
      tagline: "The golden path demands a final sacrifice.",
      poster: "assets/posters/dune-part-three.jpg?v=2",
      languages: ["English", "Hindi"],
      filterLanguages: ["English", "Hindi"],
      genres: ["Sci-Fi", "Adventure"],
      formats: ["IMAX", "2D"],
      rating: "9.5",
      votes: "275K Interested",
      certificate: "UA 13+",
      duration: "2h 52m",
      releaseDate: "18 Dec 2026",
      accent: "#F5C518",
      director: "Denis Villeneuve",
      cast: ["Timothée Chalamet", "Zendaya", "Florence Pugh", "Anya Taylor-Joy", "Jason Momoa", "Robert Pattinson"],
      synopsis:
        "Twelve years into Emperor Paul Atreides' reign, Arrakis transforms while conspiracy brews inside the imperial court. Denis Villeneuve concludes the monumental Messiah saga in breathtaking IMAX."
    },
    {
      id: "king",
      title: "King",
      tagline: "In a city of pawns, never corner the King.",
      poster: "assets/posters/king.jpg",
      languages: ["Hindi"],
      filterLanguages: ["Hindi"],
      genres: ["Action", "Thriller"],
      formats: ["2D", "IMAX"],
      rating: "9.3",
      votes: "340K Interested",
      certificate: "UA 16+",
      duration: "2h 36m",
      releaseDate: "25 Dec 2026",
      accent: "#E50914",
      director: "Siddharth Anand",
      cast: ["Shah Rukh Khan", "Suhana Khan", "Deepika Padukone", "Abhishek Bachchan", "Anil Kapoor", "Rani Mukerji"],
      synopsis:
        "A legendary underworld tactician mentors a young prodigy in the shadows of Europe's criminal empire—until a ruthless rival sparks an explosive war across borders this Christmas."
    }
  ],

  showtimesByFormat: {
    "IMAX 3D": ["10:15 AM", "01:45 PM", "05:30 PM", "09:15 PM"],
    "IMAX": ["11:00 AM", "02:30 PM", "06:15 PM", "09:45 PM"],
    "4DX": ["10:45 AM", "02:00 PM", "05:45 PM", "09:30 PM"],
    "3D": ["11:30 AM", "03:00 PM", "06:45 PM", "10:00 PM"],
    "2D": ["09:45 AM", "01:15 PM", "04:45 PM", "08:15 PM", "10:45 PM"]
  },

  pricingByFormat: {
    "IMAX 3D": { vip: 750, prime: 520, classic: 340 },
    "IMAX": { vip: 690, prime: 480, classic: 310 },
    "4DX": { vip: 720, prime: 490, classic: 330 },
    "3D": { vip: 590, prime: 410, classic: 260 },
    "2D": { vip: 520, prime: 360, classic: 220 }
  }
};
