// server.ts
import express from "express";
import path from "path";
import fs from "fs";
import { GoogleGenAI, ThinkingLevel } from "@google/genai";
import dotenv from "dotenv";

// src/data/broadVerifiedCategories.ts
var BROAD_VERIFIED_CATEGORIES = [
  {
    id: "billion-dollar-movies",
    commonalityIds: [201],
    breadth: "broad",
    requiredMedia: ["movies", "animation", "comics"],
    keywords: ["grossed over a billion dollars", "billion dollars", "billion-dollar movie"],
    trait: "Both characters are from movies that grossed over a billion dollars.",
    name: "All characters are from movies that grossed over a billion dollars",
    characters: [
      { name: "Iron Man (Tony Stark)", origin: "Marvel", wikiSlug: "Iron_Man", hint: "Armored Avenger from Endgame & Avengers", mediaType: "comics" },
      { name: "Spider-Man (Peter Parker)", origin: "Marvel", wikiSlug: "Spider-Man", hint: "Web-slinger from No Way Home", mediaType: "comics" },
      { name: "Elsa", origin: "Frozen / Disney", wikiSlug: "Elsa_(Frozen)", hint: 'Snow Queen of Arendelle who sings "Let It Go"', mediaType: "animation" },
      { name: "Barbie", origin: "Barbie (2023)", wikiSlug: "Barbie", hint: "Stereotypical Barbie from Barbieland", mediaType: "movies" },
      { name: "Mario", origin: "The Super Mario Bros. Movie / Nintendo", wikiSlug: "Mario", hint: "Mustachioed plumber from the billion-dollar animated hit", mediaType: "games" },
      { name: "Sheriff Woody", origin: "Toy Story / Pixar", wikiSlug: "Sheriff_Woody", hint: "Pull-string cowboy from Toy Story 3 & 4", mediaType: "animation" },
      { name: "Buzz Lightyear", origin: "Toy Story / Pixar", wikiSlug: "Buzz_Lightyear", hint: "Space Ranger from Toy Story 3 & 4", mediaType: "animation" },
      { name: "Harry Potter", origin: "Harry Potter", wikiSlug: "Harry_Potter_(character)", hint: "Boy Who Lived from Deathly Hallows Part 2", mediaType: "movies" },
      { name: "Gandalf", origin: "The Lord of the Rings", wikiSlug: "Gandalf", hint: "Wizard from The Return of the King", mediaType: "movies" },
      { name: "Captain Jack Sparrow", origin: "Pirates of the Caribbean", wikiSlug: "Jack_Sparrow", hint: "Eccentric captain from Dead Man's Chest", mediaType: "movies" },
      { name: "Batman (Bruce Wayne)", origin: "DC Comics", wikiSlug: "Batman", hint: "Gotham vigilante from The Dark Knight", mediaType: "comics" },
      { name: "The Joker", origin: "DC Comics", wikiSlug: "Joker_(character)", hint: "Clown Prince of Crime from The Dark Knight & Joker", mediaType: "comics" },
      { name: "Simba", origin: "The Lion King / Disney", wikiSlug: "Simba", hint: "Lion prince from the billion-dollar Lion King", mediaType: "animation" },
      { name: "Darth Vader", origin: "Star Wars", wikiSlug: "Darth_Vader", hint: "Sith Lord from Rogue One & Star Wars", mediaType: "movies" },
      { name: "Luke Skywalker", origin: "Star Wars", wikiSlug: "Luke_Skywalker", hint: "Jedi Master from The Force Awakens & The Last Jedi", mediaType: "movies" },
      { name: "Gru", origin: "Despicable Me", wikiSlug: "Gru", hint: "Scarf-wearing mastermind of the Minions", mediaType: "animation" },
      { name: "Dory", origin: "Finding Dory / Pixar", wikiSlug: "Dory_(Finding_Nemo)", hint: "Forgetful blue tang from Finding Dory", mediaType: "animation" },
      { name: "Joy", origin: "Inside Out / Pixar", wikiSlug: "Inside_Out_(2015_film)", hint: "Glowing yellow emotion from Inside Out 2", mediaType: "animation" },
      { name: "Judy Hopps", origin: "Zootopia / Disney", wikiSlug: "Judy_Hopps", hint: "Rookie rabbit officer from Zootopia", mediaType: "animation" },
      { name: "James Bond", origin: "James Bond / Skyfall", wikiSlug: "James_Bond", hint: "007 secret agent from Skyfall", mediaType: "movies" },
      { name: "Thanos", origin: "Marvel", wikiSlug: "Thanos", hint: "Mad Titan from Infinity War & Endgame", mediaType: "comics" },
      { name: "Deadpool", origin: "Marvel", wikiSlug: "Deadpool", hint: "Merc with a mouth from Deadpool & Wolverine", mediaType: "comics" }
    ]
  },
  {
    id: "famously-smart",
    commonalityIds: [202],
    breadth: "broad",
    keywords: ["are smart", "famously smart", "geniuses", "brilliant"],
    trait: "Both characters are smart.",
    name: "All characters are famously smart",
    characters: [
      { name: "Hermione Granger", origin: "Harry Potter", wikiSlug: "Hermione_Granger", hint: "Brightest witch of her age at Hogwarts", mediaType: "movies" },
      { name: "Sherlock Holmes", origin: "Arthur Conan Doyle", wikiSlug: "Sherlock_Holmes", hint: "Master consulting detective of 221B Baker Street", mediaType: "books" },
      { name: "Tony Stark (Iron Man)", origin: "Marvel", wikiSlug: "Iron_Man", hint: "Genius billionaire engineer who built an armored suit in a cave", mediaType: "comics" },
      { name: "Batman (Bruce Wayne)", origin: "DC Comics", wikiSlug: "Batman", hint: "World's Greatest Detective and master tactician", mediaType: "comics" },
      { name: "Velma Dinkley", origin: "Scooby-Doo", wikiSlug: "Velma_Dinkley", hint: "Brains of Mystery Incorporated", mediaType: "animation" },
      { name: "Lisa Simpson", origin: "The Simpsons", wikiSlug: "Lisa_Simpson", hint: "Saxophone-playing child prodigy of Springfield", mediaType: "animation" },
      { name: "Albert Einstein", origin: "Science / History", wikiSlug: "Albert_Einstein", hint: "Nobel-winning physicist behind relativity", mediaType: "real_world" },
      { name: "Marie Curie", origin: "Science / History", wikiSlug: "Marie_Curie", hint: "Pioneering physicist and chemist who won two Nobel Prizes", mediaType: "real_world" },
      { name: "Spock", origin: "Star Trek", wikiSlug: "Spock", hint: "Logical half-Vulcan science officer of the Enterprise", mediaType: "tv" },
      { name: "Doc Brown", origin: "Back to the Future", wikiSlug: "Doc_Brown", hint: "Wild-haired inventor of the flux capacitor", mediaType: "movies" },
      { name: "Walter White", origin: "Breaking Bad", wikiSlug: "Walter_White_(Breaking_Bad)", hint: "Brilliant chemist turned Albuquerque mastermind", mediaType: "tv" },
      { name: "Rick Sanchez", origin: "Rick and Morty", wikiSlug: "Rick_Sanchez", hint: "Dimension-hopping mad scientist grandfather", mediaType: "animation" },
      { name: "Dexter", origin: "Dexter's Laboratory", wikiSlug: "Dexter%27s_Laboratory", hint: "Boy genius with a hidden high-tech lab", mediaType: "animation" },
      { name: "Bruce Banner (Hulk)", origin: "Marvel", wikiSlug: "Hulk", hint: "Nuclear physicist with seven PhDs", mediaType: "comics" },
      { name: "Matilda Wormwood", origin: "Roald Dahl", wikiSlug: "Matilda_Wormwood", hint: "Book-loving child prodigy who outwits Miss Trunchbull", mediaType: "books" },
      { name: "Tyrion Lannister", origin: "Game of Thrones", wikiSlug: "Tyrion_Lannister", hint: "Sharp-witted Hand of the King who drinks and knows things", mediaType: "tv" },
      { name: "L (L Lawliet)", origin: "Death Note", wikiSlug: "L_(Death_Note)", hint: "Eccentric world-class detective hunting Kira", mediaType: "anime" },
      { name: "Bulma", origin: "Dragon Ball", wikiSlug: "Bulma", hint: "Genius Capsule Corp inventor of the Dragon Radar", mediaType: "anime" },
      { name: "Elle Woods", origin: "Legally Blonde", wikiSlug: "Elle_Woods", hint: "Pink-clad Harvard Law standout who solves the murder case", mediaType: "movies" },
      { name: "Gregory House", origin: "House, M.D.", wikiSlug: "Gregory_House", hint: "Cane-wielding medical diagnostic genius", mediaType: "tv" },
      { name: "Jimmy Neutron", origin: "Nickelodeon", wikiSlug: "Jimmy_Neutron", hint: "Swirl-haired boy genius who has brain blasts", mediaType: "animation" },
      { name: "Dr. Eggman (Robotnik)", origin: "Sonic / Sega", wikiSlug: "Doctor_Eggman", hint: "Mustachioed robotics genius with a 300 IQ", mediaType: "games" }
    ]
  },
  {
    id: "no-trousers",
    commonalityIds: [203],
    breadth: "broad",
    keywords: ["don't wear trousers", "no trousers", "no pants", "don't wear pants"],
    trait: "Both characters don't wear trousers.",
    name: "All characters don't wear trousers",
    characters: [
      { name: "Donald Duck", origin: "Disney", wikiSlug: "Donald_Duck", hint: "Sailor-shirted duck who famously skips pants", mediaType: "animation" },
      { name: "Winnie the Pooh", origin: "Disney / A. A. Milne", wikiSlug: "Winnie-the-Pooh", hint: "Honey-loving bear wearing only a cropped red shirt", mediaType: "animation" },
      { name: "Porky Pig", origin: "Looney Tunes", wikiSlug: "Porky_Pig", hint: "Stuttering pig in a blue jacket and bow tie with no pants", mediaType: "animation" },
      { name: "Sonic the Hedgehog", origin: "Sega", wikiSlug: "Sonic_the_Hedgehog_(character)", hint: "Supersonic blue hedgehog wearing only sneakers and gloves", mediaType: "games" },
      { name: "Bugs Bunny", origin: "Looney Tunes", wikiSlug: "Bugs_Bunny", hint: "Carrot-munching rabbit wearing only white gloves", mediaType: "animation" },
      { name: "Pikachu", origin: "Pokemon", wikiSlug: "Pikachu", hint: "Electric yellow mouse with lightning tail", mediaType: "anime" },
      { name: "Snoopy", origin: "Peanuts / Charles M. Schulz", wikiSlug: "Snoopy", hint: "Beagle daydreaming atop his red doghouse", mediaType: "comics" },
      { name: "Scooby-Doo", origin: "Scooby-Doo", wikiSlug: "Scooby-Doo_(character)", hint: "Mystery-solving Great Dane wearing just a teal collar", mediaType: "animation" },
      { name: "Kermit the Frog", origin: "The Muppets", wikiSlug: "Kermit_the_Frog", hint: "Green banjo-playing frog with a pointed collar", mediaType: "animation" },
      { name: "Cookie Monster", origin: "Sesame Street", wikiSlug: "Cookie_Monster", hint: "Furry blue monster devouring chocolate chip cookies", mediaType: "animation" },
      { name: "Dobby", origin: "Harry Potter", wikiSlug: "Dobby_(Harry_Potter)", hint: "House-elf freed by a single sock, wearing a pillowcase", mediaType: "movies" },
      { name: "Yoda", origin: "Star Wars", wikiSlug: "Yoda", hint: "Ancient green Jedi Master draped in simple robes", mediaType: "movies" },
      { name: "Stitch", origin: "Lilo & Stitch", wikiSlug: "Stitch_(Lilo_%26_Stitch)", hint: "Fluffy blue alien experiment running barefoot in Hawaii", mediaType: "animation" },
      { name: "Garfield", origin: "Garfield / Jim Davis", wikiSlug: "Garfield_(character)", hint: "Lasagna-loving orange tabby who hates Mondays", mediaType: "comics" },
      { name: "Paddington Bear", origin: "Michael Bond", wikiSlug: "Paddington_Bear", hint: "Polite bear wearing a blue duffle coat, red hat, and no trousers", mediaType: "books" },
      { name: "Perry the Platypus", origin: "Phineas and Ferb", wikiSlug: "Perry_the_Platypus", hint: "Secret agent platypus wearing only a brown fedora", mediaType: "animation" },
      { name: "Simba", origin: "The Lion King / Disney", wikiSlug: "Simba", hint: "Lion ruler of the Pride Lands", mediaType: "animation" },
      { name: "WALL-E", origin: "Pixar", wikiSlug: "WALL-E_(character)", hint: "Trash-compacting yellow robot rolling on tank treads", mediaType: "animation" },
      { name: "R2-D2", origin: "Star Wars", wikiSlug: "R2-D2", hint: "Cylindrical blue-and-white astromech droid", mediaType: "movies" },
      { name: "Alvin Seville", origin: "Alvin and the Chipmunks", wikiSlug: "Alvin_and_the_Chipmunks", hint: "Troublemaking chipmunk in an oversized red sweater", mediaType: "animation" },
      { name: "Kirby", origin: "Nintendo", wikiSlug: "Kirby_(character)", hint: "Round pink puffball wearing only red shoes", mediaType: "games" },
      { name: "Tom Cat", origin: "Tom and Jerry", wikiSlug: "Tom_Cat", hint: "Grey-and-white cartoon housecat forever chasing a mouse", mediaType: "animation" }
    ]
  },
  {
    id: "royalty-monarchs",
    commonalityIds: [204],
    breadth: "broad",
    keywords: ["are royalty", "kings, queens, princes, or princesses"],
    trait: "Both characters are royalty (kings, queens, princes, or princesses).",
    name: "All characters are royalty",
    characters: [
      { name: "Simba", origin: "The Lion King / Disney", wikiSlug: "Simba", hint: "Lion prince who becomes King of the Pride Lands", mediaType: "animation" },
      { name: "Elsa", origin: "Frozen / Disney", wikiSlug: "Elsa_(Frozen)", hint: "Ice-powered Queen of Arendelle", mediaType: "animation" },
      { name: "Cinderella", origin: "Disney / Fairy Tale", wikiSlug: "Cinderella_(Disney_character)", hint: "Glass-slipper princess who marries Prince Charming", mediaType: "animation" },
      { name: "Princess Leia Organa", origin: "Star Wars", wikiSlug: "Princess_Leia", hint: "Rebel leader and Princess of Alderaan", mediaType: "movies" },
      { name: "Princess Peach", origin: "Nintendo / Super Mario", wikiSlug: "Princess_Peach", hint: "Pink-gowned ruler of the Mushroom Kingdom", mediaType: "games" },
      { name: "King Arthur", origin: "Arthurian Legend", wikiSlug: "King_Arthur", hint: "Legendary King of Camelot who pulled Excalibur", mediaType: "books" },
      { name: "Aragorn", origin: "The Lord of the Rings", wikiSlug: "Aragorn", hint: "Ranger crowned High King of Gondor", mediaType: "movies" },
      { name: "Black Panther (T'Challa)", origin: "Marvel", wikiSlug: "Black_Panther_(character)", hint: "Warrior King of Wakanda", mediaType: "comics" },
      { name: "Cleopatra", origin: "Ancient Egypt / History", wikiSlug: "Cleopatra", hint: "Last active Queen of Ptolemaic Egypt", mediaType: "real_world" },
      { name: "Ariel", origin: "The Little Mermaid / Disney", wikiSlug: "Ariel_(The_Little_Mermaid)", hint: "Red-haired mermaid princess of Atlantica", mediaType: "animation" },
      { name: "Princess Zelda", origin: "The Legend of Zelda", wikiSlug: "Princess_Zelda", hint: "Wise princess of the Kingdom of Hyrule", mediaType: "games" },
      { name: "Prince Zuko", origin: "Avatar: The Last Airbender", wikiSlug: "Zuko", hint: "Scarred Fire Nation prince who becomes Fire Lord", mediaType: "animation" },
      { name: "Vegeta", origin: "Dragon Ball", wikiSlug: "Vegeta", hint: "Proud Prince of all Saiyans", mediaType: "anime" },
      { name: "Daenerys Targaryen", origin: "Game of Thrones", wikiSlug: "Daenerys_Targaryen", hint: "Mother of Dragons claiming the Iron Throne", mediaType: "tv" },
      { name: "Queen Elizabeth II", origin: "British Monarchy", wikiSlug: "Elizabeth_II", hint: "Longest-reigning British monarch in history", mediaType: "real_world" },
      { name: "Thor", origin: "Marvel", wikiSlug: "Thor_(Marvel_Comics)", hint: "Hammer-wielding Prince and King of Asgard", mediaType: "comics" },
      { name: "Bowser", origin: "Nintendo / Super Mario", wikiSlug: "Bowser", hint: "Fire-breathing King of the Koopas", mediaType: "games" },
      { name: "Belle", origin: "Beauty and the Beast / Disney", wikiSlug: "Belle_(Beauty_and_the_Beast)", hint: "Book-loving heroine who marries the Beast prince", mediaType: "animation" },
      { name: "Wonder Woman (Diana)", origin: "DC Comics", wikiSlug: "Wonder_Woman", hint: "Amazonian Princess of Themyscira", mediaType: "comics" },
      { name: "King Midas", origin: "Greek Mythology", wikiSlug: "Midas", hint: "Ancient king whose touch turned everything to gold", mediaType: "books" }
    ]
  },
  {
    id: "animals-creatures",
    commonalityIds: [205],
    breadth: "broad",
    keywords: ["animals or animal-like creatures", "are animals"],
    trait: "Both characters are animals or animal-like creatures.",
    name: "All characters are animals or animal-like creatures",
    characters: [
      { name: "Mickey Mouse", origin: "Disney", wikiSlug: "Mickey_Mouse", hint: "World-famous mouse wearing red shorts and white gloves", mediaType: "animation" },
      { name: "Bugs Bunny", origin: "Looney Tunes", wikiSlug: "Bugs_Bunny", hint: "Wise-cracking grey rabbit eating carrots", mediaType: "animation" },
      { name: "Scooby-Doo", origin: "Scooby-Doo", wikiSlug: "Scooby-Doo_(character)", hint: "Cowardly mystery-solving Great Dane", mediaType: "animation" },
      { name: "Pikachu", origin: "Pokemon", wikiSlug: "Pikachu", hint: "Yellow electric mouse Pokemon", mediaType: "anime" },
      { name: "Sonic the Hedgehog", origin: "Sega", wikiSlug: "Sonic_the_Hedgehog_(character)", hint: "Super-fast blue anthropomorphic hedgehog", mediaType: "games" },
      { name: "Simba", origin: "The Lion King / Disney", wikiSlug: "Simba", hint: "Golden lion king of Pride Rock", mediaType: "animation" },
      { name: "Paddington Bear", origin: "Michael Bond", wikiSlug: "Paddington_Bear", hint: "Marmalade-loving bear from Darkest Peru", mediaType: "books" },
      { name: "Garfield", origin: "Garfield / Jim Davis", wikiSlug: "Garfield_(character)", hint: "Lazy orange tabby obsessed with lasagna", mediaType: "comics" },
      { name: "Kermit the Frog", origin: "The Muppets", wikiSlug: "Kermit_the_Frog", hint: "Green frog leader of the Muppets", mediaType: "animation" },
      { name: "Snoopy", origin: "Peanuts / Charles M. Schulz", wikiSlug: "Snoopy", hint: "Charlie Brown's imaginative white beagle", mediaType: "comics" },
      { name: "Remy", origin: "Ratatouille / Pixar", wikiSlug: "Remy_(Ratatouille)", hint: "Gourmet Parisian rat chef", mediaType: "animation" },
      { name: "Rocket Raccoon", origin: "Marvel / Guardians of the Galaxy", wikiSlug: "Rocket_(Marvel_Comics)", hint: "Wisecracking cybernetic raccoon pilot", mediaType: "comics" },
      { name: "Donkey", origin: "Shrek / DreamWorks", wikiSlug: "Donkey_(Shrek)", hint: "Chattering equine best friend of Shrek", mediaType: "animation" },
      { name: "Po (Kung Fu Panda)", origin: "Kung Fu Panda / DreamWorks", wikiSlug: "Po_(Kung_Fu_Panda)", hint: "Noodle-loving giant panda Dragon Warrior", mediaType: "animation" },
      { name: "Bluey Heeler", origin: "Bluey", wikiSlug: "Bluey_(TV_series)", hint: "Energetic six-year-old Blue Heeler puppy", mediaType: "animation" },
      { name: "Donkey Kong", origin: "Nintendo", wikiSlug: "Donkey_Kong_(character)", hint: "Tie-wearing gorilla throwing barrels", mediaType: "games" },
      { name: "Aslan", origin: "The Chronicles of Narnia", wikiSlug: "Aslan", hint: "Majestic talking lion ruler of Narnia", mediaType: "books" },
      { name: "Tony Tony Chopper", origin: "One Piece", wikiSlug: "Tony_Tony_Chopper", hint: "Blue-nosed reindeer doctor of the Straw Hat Pirates", mediaType: "anime" },
      { name: "Master Splinter", origin: "Teenage Mutant Ninja Turtles", wikiSlug: "Splinter_(Teenage_Mutant_Ninja_Turtles)", hint: "Wise martial-arts rat sensei", mediaType: "comics" },
      { name: "Hedwig", origin: "Harry Potter", wikiSlug: "Magical_creatures_in_Harry_Potter#Hedwig", hint: "Snowy owl companion of Harry Potter", mediaType: "movies" }
    ]
  },
  {
    id: "rich-wealthy",
    commonalityIds: [206],
    breadth: "broad",
    keywords: ["rich or wealthy", "are wealthy", "billionaire"],
    trait: "Both characters are rich or wealthy.",
    name: "All characters are rich or wealthy",
    characters: [
      { name: "Bruce Wayne (Batman)", origin: "DC Comics", wikiSlug: "Batman", hint: "Billionaire owner of Wayne Enterprises", mediaType: "comics" },
      { name: "Tony Stark (Iron Man)", origin: "Marvel", wikiSlug: "Iron_Man", hint: "Billionaire tech mogul and Avenger", mediaType: "comics" },
      { name: "Scrooge McDuck", origin: "Disney", wikiSlug: "Scrooge_McDuck", hint: "Duck tycoon who swims in a vault of gold coins", mediaType: "animation" },
      { name: "Richie Rich", origin: "Harvey Comics", wikiSlug: "Richie_Rich_(character)", hint: "The Poor Little Rich Boy with his own roller coaster", mediaType: "comics" },
      { name: "Jay Gatsby", origin: "The Great Gatsby", wikiSlug: "Jay_Gatsby", hint: "Mysterious Jazz Age millionaire throwing lavish Long Island parties", mediaType: "books" },
      { name: "Lex Luthor", origin: "DC Comics", wikiSlug: "Lex_Luthor", hint: "Billionaire CEO of LexCorp and Superman's rival", mediaType: "comics" },
      { name: "Mr. Burns", origin: "The Simpsons", wikiSlug: "Mr._Burns", hint: 'Wealthy Springfield nuclear plant owner saying "Excellent"', mediaType: "animation" },
      { name: "Mr. Krabs", origin: "SpongeBob SquarePants", wikiSlug: "Mr._Krabs", hint: "Money-obsessed crab owner of the Krusty Krab", mediaType: "animation" },
      { name: "Cruella de Vil", origin: "101 Dalmatians / Disney", wikiSlug: "Cruella_de_Vil", hint: "Wealthy fur-obsessed London fashion heiress", mediaType: "animation" },
      { name: "Lara Croft", origin: "Tomb Raider", wikiSlug: "Lara_Croft", hint: "Aristocratic archaeologist living in Croft Manor", mediaType: "games" },
      { name: "Black Panther (T'Challa)", origin: "Marvel", wikiSlug: "Black_Panther_(character)", hint: "King of vibranium-rich Wakanda", mediaType: "comics" },
      { name: "Seto Kaiba", origin: "Yu-Gi-Oh!", wikiSlug: "Seto_Kaiba", hint: "Billionaire gaming CEO with a Blue-Eyes White Dragon jet", mediaType: "anime" },
      { name: "Bulma", origin: "Dragon Ball", wikiSlug: "Bulma", hint: "Heiress to the massively wealthy Capsule Corporation", mediaType: "anime" },
      { name: "Miranda Priestly", origin: "The Devil Wears Prada", wikiSlug: "Miranda_Priestly", hint: "Icy, high-powered fashion magazine editor-in-chief", mediaType: "movies" },
      { name: "Willy Wonka", origin: "Roald Dahl", wikiSlug: "Willy_Wonka", hint: "Eccentric owner of the world's greatest chocolate empire", mediaType: "books" },
      { name: "Ebenezer Scrooge", origin: "A Christmas Carol", wikiSlug: "Ebenezer_Scrooge", hint: "Miserly Victorian banker visited by three Christmas ghosts", mediaType: "books" },
      { name: "Logan Roy", origin: "Succession", wikiSlug: "Logan_Roy", hint: "Cutthroat billionaire media patriarch of Waystar Royco", mediaType: "tv" },
      { name: "Gomez Addams", origin: "The Addams Family", wikiSlug: "Gomez_Addams", hint: "Exuberantly wealthy patriarch blowing up model trains", mediaType: "tv" }
    ]
  },
  {
    id: "can-fly",
    commonalityIds: [207],
    breadth: "broad",
    keywords: ["can fly", "ability to fly"],
    trait: "Both characters can fly.",
    name: "All characters can fly",
    characters: [
      { name: "Superman", origin: "DC Comics", wikiSlug: "Superman", hint: "Red-caped hero soaring faster than a speeding bullet", mediaType: "comics" },
      { name: "Iron Man", origin: "Marvel", wikiSlug: "Iron_Man", hint: "Flies at Mach speed using repulsor boot thrusters", mediaType: "comics" },
      { name: "Peter Pan", origin: "Peter Pan / Disney", wikiSlug: "Peter_Pan_(Disney_character)", hint: "Boy who never grows up flying with pixie dust", mediaType: "animation" },
      { name: "Tinker Bell", origin: "Peter Pan / Disney", wikiSlug: "Tinker_Bell", hint: "Glowing fairy zipping around Neverland", mediaType: "animation" },
      { name: "Goku", origin: "Dragon Ball", wikiSlug: "Goku", hint: "Saiyan warrior soaring through the sky and riding Flying Nimbus", mediaType: "anime" },
      { name: "Dumbo", origin: "Dumbo / Disney", wikiSlug: "Dumbo", hint: "Baby circus elephant who flies with his giant ears", mediaType: "animation" },
      { name: "Toothless", origin: "How to Train Your Dragon", wikiSlug: "Toothless", hint: "Night Fury dragon soaring over Berk", mediaType: "animation" },
      { name: "Thor", origin: "Marvel", wikiSlug: "Thor_(Marvel_Comics)", hint: "God of Thunder propelled through the sky by Mjolnir", mediaType: "comics" },
      { name: "Storm", origin: "Marvel / X-Men", wikiSlug: "Storm_(Marvel_Comics)", hint: "Mutant who rides hurricane winds through the clouds", mediaType: "comics" },
      { name: "Aang", origin: "Avatar: The Last Airbender", wikiSlug: "Aang", hint: "Airbender gliding through the air on his staff", mediaType: "animation" },
      { name: "Kirby", origin: "Nintendo", wikiSlug: "Kirby_(character)", hint: "Pink hero puffing up with air to float across Dream Land", mediaType: "games" },
      { name: "Mary Poppins", origin: "Mary Poppins", wikiSlug: "Mary_Poppins_(character)", hint: "Magical British nanny gliding down by umbrella", mediaType: "movies" },
      { name: "Harry Potter", origin: "Harry Potter", wikiSlug: "Harry_Potter_(character)", hint: "Gryffindor Seeker soaring on a Firebolt broomstick", mediaType: "movies" },
      { name: "Wonder Woman", origin: "DC Comics", wikiSlug: "Wonder_Woman", hint: "Amazonian champion soaring above the clouds", mediaType: "comics" },
      { name: "Genie", origin: "Aladdin / Disney", wikiSlug: "Genie_(Disney)", hint: "Cosmic blue spirit floating freely out of his lamp", mediaType: "animation" },
      { name: "Blossom", origin: "The Powerpuff Girls", wikiSlug: "The_Powerpuff_Girls", hint: "Pink-bowed superhero kid zooming over Townsville", mediaType: "animation" },
      { name: "Spyro the Dragon", origin: "Spyro", wikiSlug: "Spyro_(character)", hint: "Purple dragon gliding across fantasy realms", mediaType: "games" },
      { name: "Mothra", origin: "Toho / Godzilla", wikiSlug: "Mothra", hint: "Colossal winged kaiju guardian moth", mediaType: "movies" },
      { name: "Sailor Moon", origin: "Sailor Moon", wikiSlug: "Sailor_Moon_(character)", hint: "Magical girl leaping and soaring in moonlight", mediaType: "anime" },
      { name: "Count Dracula", origin: "Bram Stoker", wikiSlug: "Count_Dracula", hint: "Transylvanian vampire who transforms into a flying bat", mediaType: "books" }
    ]
  },
  {
    id: "iconic-villains",
    commonalityIds: [208],
    breadth: "broad",
    keywords: ["villains or bad guys", "are villains"],
    trait: "Both characters are villains or bad guys.",
    name: "All characters are villains or bad guys",
    characters: [
      { name: "Darth Vader", origin: "Star Wars", wikiSlug: "Darth_Vader", hint: "Black-armored Sith Lord wielding a red lightsaber", mediaType: "movies" },
      { name: "The Joker", origin: "DC Comics", wikiSlug: "Joker_(character)", hint: "Green-haired agent of chaos in Gotham", mediaType: "comics" },
      { name: "Thanos", origin: "Marvel", wikiSlug: "Thanos", hint: "Purple titan snapping away half of all life", mediaType: "comics" },
      { name: "Lord Voldemort", origin: "Harry Potter", wikiSlug: "Lord_Voldemort", hint: "Dark wizard who must not be named", mediaType: "movies" },
      { name: "Maleficent", origin: "Sleeping Beauty / Disney", wikiSlug: "Maleficent", hint: "Horned dark fairy who curses Princess Aurora", mediaType: "animation" },
      { name: "Bowser", origin: "Nintendo / Super Mario", wikiSlug: "Bowser", hint: "Spiked turtle king forever kidnapping Princess Peach", mediaType: "games" },
      { name: "Scar", origin: "The Lion King / Disney", wikiSlug: "Scar_(The_Lion_King)", hint: "Scheming dark-maned lion uncle of Simba", mediaType: "animation" },
      { name: "Cruella de Vil", origin: "101 Dalmatians / Disney", wikiSlug: "Cruella_de_Vil", hint: "Fur-obsessed villain plotting to steal puppies", mediaType: "animation" },
      { name: "Hannibal Lecter", origin: "The Silence of the Lambs", wikiSlug: "Hannibal_Lecter", hint: "Cultured, chilling psychiatrist behind glass", mediaType: "movies" },
      { name: "Freddy Krueger", origin: "A Nightmare on Elm Street", wikiSlug: "Freddy_Krueger", hint: "Striped-sweater dream stalker with razor gloves", mediaType: "movies" },
      { name: "Loki", origin: "Marvel", wikiSlug: "Loki_(Marvel_Comics)", hint: "Horned God of Mischief who invaded New York", mediaType: "comics" },
      { name: "Dr. Eggman", origin: "Sonic / Sega", wikiSlug: "Doctor_Eggman", hint: "Mustachioed scientist building robots to stop Sonic", mediaType: "games" },
      { name: "Frieza", origin: "Dragon Ball", wikiSlug: "Frieza", hint: "Galactic tyrant who destroyed Planet Vegeta", mediaType: "anime" },
      { name: "Sauron", origin: "The Lord of the Rings", wikiSlug: "Sauron", hint: "Dark Lord of Mordor who forged the One Ring", mediaType: "movies" },
      { name: "Ursula", origin: "The Little Mermaid / Disney", wikiSlug: "Ursula_(The_Little_Mermaid)", hint: "Tentacled sea witch stealing Ariel's voice", mediaType: "animation" },
      { name: "Green Goblin", origin: "Marvel", wikiSlug: "Green_Goblin", hint: "Glider-riding pumpkin-bomb nemesis of Spider-Man", mediaType: "comics" },
      { name: "Lex Luthor", origin: "DC Comics", wikiSlug: "Lex_Luthor", hint: "Bald billionaire archenemy of Superman", mediaType: "comics" },
      { name: "Hans Gruber", origin: "Die Hard", wikiSlug: "Hans_Gruber", hint: "Suave European mastermind seizing Nakatomi Plaza", mediaType: "movies" },
      { name: "Vecna", origin: "Stranger Things", wikiSlug: "Vecna_(Stranger_Things)", hint: "Chilling Upside Down ruler terrorizing Hawkins", mediaType: "tv" },
      { name: "Ganondorf", origin: "The Legend of Zelda", wikiSlug: "Ganon", hint: "Gerudo King of Evil seeking the Triforce", mediaType: "games" }
    ]
  },
  {
    id: "superheroes-vigilantes",
    commonalityIds: [209],
    breadth: "broad",
    requiredMedia: ["comics", "animation", "anime", "movies"],
    keywords: ["superheroes or masked crime-fighters", "are superheroes"],
    trait: "Both characters are superheroes or masked crime-fighters.",
    name: "All characters are superheroes or crime-fighters",
    characters: [
      { name: "Spider-Man", origin: "Marvel", wikiSlug: "Spider-Man", hint: "Web-slinging protector of New York", mediaType: "comics" },
      { name: "Batman", origin: "DC Comics", wikiSlug: "Batman", hint: "Caped Crusader watching over Gotham", mediaType: "comics" },
      { name: "Superman", origin: "DC Comics", wikiSlug: "Superman", hint: "Man of Steel defending Metropolis", mediaType: "comics" },
      { name: "Wonder Woman", origin: "DC Comics", wikiSlug: "Wonder_Woman", hint: "Amazonian warrior with golden lasso and bracelets", mediaType: "comics" },
      { name: "Iron Man", origin: "Marvel", wikiSlug: "Iron_Man", hint: "Armored Avenger powered by an arc reactor", mediaType: "comics" },
      { name: "Captain America", origin: "Marvel", wikiSlug: "Captain_America", hint: "Super-soldier wielding a vibranium shield", mediaType: "comics" },
      { name: "Thor", origin: "Marvel", wikiSlug: "Thor_(Marvel_Comics)", hint: "Thunder-summoning Avenger from Asgard", mediaType: "comics" },
      { name: "Hulk", origin: "Marvel", wikiSlug: "Hulk", hint: "Emerald powerhouse smashing through threats", mediaType: "comics" },
      { name: "Black Panther", origin: "Marvel", wikiSlug: "Black_Panther_(character)", hint: "Wakandan king in a kinetic vibranium suit", mediaType: "comics" },
      { name: "Wolverine", origin: "Marvel / X-Men", wikiSlug: "Wolverine_(character)", hint: "Adamantium-clawed mutant X-Man", mediaType: "comics" },
      { name: "Mr. Incredible", origin: "The Incredibles / Pixar", wikiSlug: "Mr._Incredible", hint: "Super-strong dad in a red-and-black supersuit", mediaType: "animation" },
      { name: "Elastigirl", origin: "The Incredibles / Pixar", wikiSlug: "Elastigirl", hint: "Stretchy superhero mom fighting crime", mediaType: "animation" },
      { name: "All Might", origin: "My Hero Academia", wikiSlug: "All_Might", hint: 'Smiling Symbol of Peace proclaiming "I am here!"', mediaType: "anime" },
      { name: "Izuku Midoriya (Deku)", origin: "My Hero Academia", wikiSlug: "Izuku_Midoriya", hint: "Green-haired student inheriting One For All", mediaType: "anime" },
      { name: "Sailor Moon", origin: "Sailor Moon", wikiSlug: "Sailor_Moon_(character)", hint: "Champion of love and justice fighting in a sailor suit", mediaType: "anime" },
      { name: "Blossom", origin: "The Powerpuff Girls", wikiSlug: "The_Powerpuff_Girls", hint: "Leader of the kindergarten superheroes of Townsville", mediaType: "animation" },
      { name: "Leonardo", origin: "Teenage Mutant Ninja Turtles", wikiSlug: "Leonardo_(Teenage_Mutant_Ninja_Turtles)", hint: "Blue-masked katana-wielding turtle hero", mediaType: "comics" },
      { name: "The Flash", origin: "DC Comics", wikiSlug: "Flash_(Barry_Allen)", hint: "Scarlet speedster racing faster than light", mediaType: "comics" },
      { name: "Doctor Strange", origin: "Marvel", wikiSlug: "Doctor_Strange", hint: "Sorcerer Supreme guarding reality", mediaType: "comics" },
      { name: "Zorro", origin: "Johnston McCulley", wikiSlug: "Zorro", hint: "Masked swashbuckler defending the people", mediaType: "books" }
    ]
  },
  {
    id: "parents-moms-dads",
    commonalityIds: [210],
    breadth: "broad",
    keywords: ["are parents", "mothers or fathers"],
    trait: "Both characters are parents.",
    name: "All characters are parents",
    characters: [
      { name: "Homer Simpson", origin: "The Simpsons", wikiSlug: "Homer_Simpson", hint: "Donut-loving father of Bart, Lisa, and Maggie", mediaType: "animation" },
      { name: "Marge Simpson", origin: "The Simpsons", wikiSlug: "Marge_Simpson", hint: "Tall-blue-haired matriarch of the Simpson family", mediaType: "animation" },
      { name: "Darth Vader", origin: "Star Wars", wikiSlug: "Darth_Vader", hint: "Galactic villain who is father to Luke and Leia", mediaType: "movies" },
      { name: "Mufasa", origin: "The Lion King / Disney", wikiSlug: "Mufasa", hint: "Wise lion king and father to Simba", mediaType: "animation" },
      { name: "Mr. Incredible", origin: "The Incredibles / Pixar", wikiSlug: "Mr._Incredible", hint: "Superhero father of Violet, Dash, and Jack-Jack", mediaType: "animation" },
      { name: "Elastigirl (Helen Parr)", origin: "The Incredibles / Pixar", wikiSlug: "Elastigirl", hint: "Stretchy superhero mom keeping her family safe", mediaType: "animation" },
      { name: "Marlin", origin: "Finding Nemo / Pixar", wikiSlug: "Finding_Nemo", hint: "Clownfish dad crossing the ocean for his son", mediaType: "animation" },
      { name: "Ned Stark", origin: "Game of Thrones", wikiSlug: "Ned_Stark", hint: "Honorable Lord of Winterfell and father of the Stark kids", mediaType: "tv" },
      { name: "Goku", origin: "Dragon Ball", wikiSlug: "Goku", hint: "Saiyan warrior and father of Gohan and Goten", mediaType: "anime" },
      { name: "Bandit Heeler", origin: "Bluey", wikiSlug: "Bluey_(TV_series)", hint: "Playful archaeologist dog dad of Bluey and Bingo", mediaType: "animation" },
      { name: "Bob Belcher", origin: "Bob's Burgers", wikiSlug: "Bob_Belcher", hint: "Burger-flipping dad of Tina, Gene, and Louise", mediaType: "animation" },
      { name: "Molly Weasley", origin: "Harry Potter", wikiSlug: "Molly_Weasley", hint: "Fiercely protective mother of seven red-haired wizards", mediaType: "movies" },
      { name: "Morticia Addams", origin: "The Addams Family", wikiSlug: "Morticia_Addams", hint: "Gothic matriarch and mother of Wednesday and Pugsley", mediaType: "tv" },
      { name: "Gru", origin: "Despicable Me", wikiSlug: "Gru", hint: "Reformed villain who adopts Margo, Edith, and Agnes", mediaType: "animation" },
      { name: "Sarah Connor", origin: "The Terminator", wikiSlug: "Sarah_Connor_(Terminator)", hint: "Fierce protector and mother of John Connor", mediaType: "movies" },
      { name: "Joel Miller", origin: "The Last of Us", wikiSlug: "Joel_(The_Last_of_Us)", hint: "Grizzled father figure escorting Ellie across America", mediaType: "games" },
      { name: "Kratos", origin: "God of War", wikiSlug: "Kratos_(God_of_War)", hint: 'Spartan warrior raising his son Atreus ("Boy!")', mediaType: "games" },
      { name: "Walter White", origin: "Breaking Bad", wikiSlug: "Walter_White_(Breaking_Bad)", hint: "Albuquerque dad of Walter Jr. and Holly", mediaType: "tv" },
      { name: "Bowser", origin: "Nintendo / Super Mario", wikiSlug: "Bowser", hint: "Koopa King and fiercely protective dad to Bowser Jr.", mediaType: "games" },
      { name: "Peter Griffin", origin: "Family Guy", wikiSlug: "Peter_Griffin", hint: "Quahog dad of Meg, Chris, and Stewie", mediaType: "animation" }
    ]
  },
  {
    id: "kids-and-teens",
    commonalityIds: [211],
    breadth: "broad",
    keywords: ["kids or teenagers", "teenagers or kids"],
    trait: "Both characters are kids or teenagers.",
    name: "All characters are kids or teenagers",
    characters: [
      { name: "Harry Potter", origin: "Harry Potter", wikiSlug: "Harry_Potter_(character)", hint: "Boy wizard who receives his Hogwarts letter at age eleven", mediaType: "movies" },
      { name: "Hermione Granger", origin: "Harry Potter", wikiSlug: "Hermione_Granger", hint: "Top student at Hogwarts School of Witchcraft and Wizardry", mediaType: "movies" },
      { name: "Spider-Man (Peter Parker)", origin: "Marvel", wikiSlug: "Spider-Man", hint: "High-schooler bitten by a radioactive spider", mediaType: "comics" },
      { name: "Bart Simpson", origin: "The Simpsons", wikiSlug: "Bart_Simpson", hint: "Perpetually ten-year-old skateboard prankster", mediaType: "animation" },
      { name: "Lisa Simpson", origin: "The Simpsons", wikiSlug: "Lisa_Simpson", hint: "Eight-year-old prodigy at Springfield Elementary", mediaType: "animation" },
      { name: "Eleven", origin: "Stranger Things", wikiSlug: "Eleven_(Stranger_Things)", hint: "Eggo-loving telekinetic kid from Hawkins", mediaType: "tv" },
      { name: "Marty McFly", origin: "Back to the Future", wikiSlug: "Marty_McFly", hint: "1985 high school teenager traveling to 1955", mediaType: "movies" },
      { name: "Percy Jackson", origin: "Rick Riordan", wikiSlug: "Percy_Jackson", hint: "Twelve-year-old demigod attending Camp Half-Blood", mediaType: "books" },
      { name: "Matilda Wormwood", origin: "Roald Dahl", wikiSlug: "Matilda_Wormwood", hint: "Brilliant little girl with telekinesis", mediaType: "books" },
      { name: "Katniss Everdeen", origin: "The Hunger Games", wikiSlug: "Katniss_Everdeen", hint: "Sixteen-year-old District 12 archer volunteering as tribute", mediaType: "movies" },
      { name: "Ash Ketchum", origin: "Pokemon", wikiSlug: "Ash_Ketchum", hint: "Forever ten-year-old trainer from Pallet Town", mediaType: "anime" },
      { name: "Naruto Uzumaki", origin: "Naruto", wikiSlug: "Naruto_Uzumaki", hint: "Hyperactive young ninja dreaming of becoming Hokage", mediaType: "anime" },
      { name: "Aang", origin: "Avatar: The Last Airbender", wikiSlug: "Aang", hint: "Twelve-year-old Air Nomad Avatar", mediaType: "animation" },
      { name: "Kevin McCallister", origin: "Home Alone", wikiSlug: "Kevin_McCallister", hint: "Eight-year-old defending his house from burglars", mediaType: "movies" },
      { name: "Charlie Brown", origin: "Peanuts / Charles M. Schulz", wikiSlug: "Charlie_Brown", hint: "Zigzag-shirted elementary school kid", mediaType: "comics" },
      { name: "Dorothy Gale", origin: "The Wizard of Oz", wikiSlug: "Dorothy_Gale", hint: "Kansas farm girl swept away to Oz", mediaType: "movies" },
      { name: "Miles Morales", origin: "Marvel / Spider-Verse", wikiSlug: "Miles_Morales", hint: "Brooklyn teen who becomes Spider-Man", mediaType: "comics" },
      { name: "Ellie", origin: "The Last of Us", wikiSlug: "Ellie_(The_Last_of_Us)", hint: "Fourteen-year-old survivor immune to Cordyceps", mediaType: "games" },
      { name: "Wednesday Addams", origin: "The Addams Family", wikiSlug: "Wednesday_Addams", hint: "Deadpan braided goth teen solving mysteries", mediaType: "tv" },
      { name: "Anne Shirley", origin: "Anne of Green Gables", wikiSlug: "Anne_Shirley", hint: "Imaginative red-haired orphan girl on Prince Edward Island", mediaType: "books" }
    ]
  },
  {
    id: "red-orange-hair",
    commonalityIds: [212],
    breadth: "broad",
    keywords: ["red or orange hair", "redhead", "ginger hair"],
    trait: "Both characters have red or orange hair.",
    name: "All characters have red or orange hair",
    characters: [
      { name: "Ariel", origin: "The Little Mermaid / Disney", wikiSlug: "Ariel_(The_Little_Mermaid)", hint: "Mermaid princess with flowing bright red hair", mediaType: "animation" },
      { name: "Ron Weasley", origin: "Harry Potter", wikiSlug: "Ron_Weasley", hint: "Flame-haired Gryffindor best friend of Harry", mediaType: "movies" },
      { name: "Merida", origin: "Brave / Pixar", wikiSlug: "Merida_(Brave)", hint: "Scottish archer princess with wild curly red hair", mediaType: "animation" },
      { name: "Jessica Rabbit", origin: "Who Framed Roger Rabbit", wikiSlug: "Jessica_Rabbit", hint: "Glamorous lounge singer with sweeping red hair", mediaType: "animation" },
      { name: "Black Widow (Natasha Romanoff)", origin: "Marvel", wikiSlug: "Black_Widow_(Natasha_Romanova)", hint: "Master spy and founding Avenger", mediaType: "comics" },
      { name: "Jean Grey", origin: "Marvel / X-Men", wikiSlug: "Jean_Grey", hint: "Telepathic mutant host of the Phoenix Force", mediaType: "comics" },
      { name: "Daphne Blake", origin: "Scooby-Doo", wikiSlug: "Daphne_Blake", hint: "Purple-dressed Mystery Inc. investigator", mediaType: "animation" },
      { name: "Little Orphan Annie", origin: "Annie / Comics", wikiSlug: "Little_Orphan_Annie", hint: 'Curly-haired optimist singing "Tomorrow"', mediaType: "books" },
      { name: "Pippi Longstocking", origin: "Astrid Lindgren", wikiSlug: "Pippi_Longstocking", hint: "Super-strong Swedish girl with sticking-out red braids", mediaType: "books" },
      { name: "Poison Ivy", origin: "DC Comics", wikiSlug: "Poison_Ivy_(character)", hint: "Botanical Gotham villainess with fiery red hair", mediaType: "comics" },
      { name: "Kim Possible", origin: "Disney", wikiSlug: "Kim_Possible_(character)", hint: "Teen secret agent saving the world after cheer practice", mediaType: "animation" },
      { name: "Chucky", origin: "Child's Play", wikiSlug: "Chucky_(character)", hint: "Possessed Good Guy doll in overalls", mediaType: "movies" },
      { name: "Jessie", origin: "Toy Story / Pixar", wikiSlug: "Jessie_(Toy_Story)", hint: "Yodeling cowgirl doll with a red yarn braid", mediaType: "animation" },
      { name: "Misty", origin: "Pokemon", wikiSlug: "Misty_(Pok%C3%A9mon)", hint: "Water-type Gym Leader with a side ponytail", mediaType: "anime" },
      { name: "Nami", origin: "One Piece", wikiSlug: "Nami_(One_Piece)", hint: "Orange-haired navigator of the Straw Hat Pirates", mediaType: "anime" },
      { name: "Ichigo Kurosaki", origin: "Bleach", wikiSlug: "Ichigo_Kurosaki", hint: "Spiky-orange-haired Soul Reaper", mediaType: "anime" },
      { name: "Sansa Stark", origin: "Game of Thrones", wikiSlug: "Sansa_Stark", hint: "Auburn-haired Lady and Queen in the North", mediaType: "tv" },
      { name: "Lois Griffin", origin: "Family Guy", wikiSlug: "Lois_Griffin", hint: "Quahog matriarch with distinctive red hair", mediaType: "animation" },
      { name: "Wendy (Wendy's)", origin: "Wendy's / Brand Mascot", wikiSlug: "Wendy%27s", hint: "Freckled fast-food icon with twin red pigtails", mediaType: "real_world" },
      { name: "Aloy", origin: "Horizon Zero Dawn", wikiSlug: "Aloy", hint: "Red-haired hunter battling robotic dinosaurs", mediaType: "games" }
    ]
  },
  {
    id: "facial-hair",
    commonalityIds: [213],
    breadth: "broad",
    keywords: ["beards or mustaches", "facial hair"],
    trait: "Both characters have beards or mustaches.",
    name: "All characters have beards or mustaches",
    characters: [
      { name: "Mario", origin: "Nintendo / Super Mario", wikiSlug: "Mario", hint: "World's most famous mustachioed plumber", mediaType: "games" },
      { name: "Luigi", origin: "Nintendo / Super Mario", wikiSlug: "Luigi", hint: "Mario's taller brother with a neat mustache", mediaType: "games" },
      { name: "Gandalf", origin: "The Lord of the Rings", wikiSlug: "Gandalf", hint: "Wizard with a sweeping long grey-and-white beard", mediaType: "movies" },
      { name: "Albus Dumbledore", origin: "Harry Potter", wikiSlug: "Albus_Dumbledore", hint: "Hogwarts Headmaster whose silver beard tucks into his belt", mediaType: "movies" },
      { name: "Tony Stark (Iron Man)", origin: "Marvel", wikiSlug: "Iron_Man", hint: "Armored billionaire sporting a styled goatee", mediaType: "comics" },
      { name: "Rubeus Hagrid", origin: "Harry Potter", wikiSlug: "Rubeus_Hagrid", hint: "Half-giant Hogwarts groundskeeper with a bushy wild beard", mediaType: "movies" },
      { name: "Ned Flanders", origin: "The Simpsons", wikiSlug: "Ned_Flanders", hint: "Left-handed Springfield neighbor with a thick mustache", mediaType: "animation" },
      { name: "Ron Swanson", origin: "Parks and Recreation", wikiSlug: "Ron_Swanson", hint: "Woodworking libertarian with a legendary mustache", mediaType: "tv" },
      { name: "Bob Belcher", origin: "Bob's Burgers", wikiSlug: "Bob_Belcher", hint: "Burger-shop dad with a prominent black mustache", mediaType: "animation" },
      { name: "Walter White", origin: "Breaking Bad", wikiSlug: "Walter_White_(Breaking_Bad)", hint: "Heisenberg sporting his signature goatee", mediaType: "tv" },
      { name: "Captain Jack Sparrow", origin: "Pirates of the Caribbean", wikiSlug: "Jack_Sparrow", hint: "Pirate captain with twin braided beard beads", mediaType: "movies" },
      { name: "Santa Claus", origin: "Folklore / Pop Culture", wikiSlug: "Santa_Claus", hint: "Jolly North Pole icon with a snow-white beard", mediaType: "books" },
      { name: "Abraham Lincoln", origin: "American History", wikiSlug: "Abraham_Lincoln", hint: "16th U.S. President with his iconic chin-curtain beard", mediaType: "real_world" },
      { name: "Salvador Dal\xED", origin: "Art / History", wikiSlug: "Salvador_Dal%C3%AD", hint: "Surrealist painter with an upturned handlebar mustache", mediaType: "real_world" },
      { name: "Hercule Poirot", origin: "Agatha Christie", wikiSlug: "Hercule_Poirot", hint: "Belgian sleuth immensely proud of his symmetrical mustache", mediaType: "books" },
      { name: "Omni-Man", origin: "Invincible / Image Comics", wikiSlug: "Omni-Man", hint: "Mustachioed Viltrumite superhero father", mediaType: "comics" },
      { name: "Master Roshi", origin: "Dragon Ball", wikiSlug: "Master_Roshi", hint: "Turtle Hermit martial arts master with a white goatee", mediaType: "anime" },
      { name: "Kratos", origin: "God of War", wikiSlug: "Kratos_(God_of_War)", hint: "Norse-era Spartan god with a thick dark beard", mediaType: "games" },
      { name: "Ted Lasso", origin: "Ted Lasso", wikiSlug: "Ted_Lasso_(character)", hint: "Optimistic football coach with a warm mustache", mediaType: "tv" },
      { name: "Colonel Sanders", origin: "KFC / Brand Mascot", wikiSlug: "Colonel_Sanders", hint: "White-suited chicken founder with white goatee and mustache", mediaType: "real_world" }
    ]
  },
  {
    id: "funny-goofy",
    commonalityIds: [214],
    breadth: "broad",
    keywords: ["funny or goofy", "famous for being funny"],
    trait: "Both characters are famous for being funny or goofy.",
    name: "All characters are famous for being funny or goofy",
    characters: [
      { name: "Homer Simpson", origin: "The Simpsons", wikiSlug: "Homer_Simpson", hint: `Clumsy Springfield dad famous for "D'oh!"`, mediaType: "animation" },
      { name: "SpongeBob SquarePants", origin: "Nickelodeon", wikiSlug: "SpongeBob_SquarePants_(character)", hint: "Bouncy yellow sea sponge full of chaotic enthusiasm", mediaType: "animation" },
      { name: "Deadpool", origin: "Marvel", wikiSlug: "Deadpool", hint: "Quippy fourth-wall-breaking antihero", mediaType: "comics" },
      { name: "Bugs Bunny", origin: "Looney Tunes", wikiSlug: "Bugs_Bunny", hint: "Classic slapstick trickster outsmarting Elmer Fudd", mediaType: "animation" },
      { name: "Genie", origin: "Aladdin / Disney", wikiSlug: "Genie_(Disney)", hint: "Rapid-fire impressionist spirit of the lamp", mediaType: "animation" },
      { name: "Donkey", origin: "Shrek / DreamWorks", wikiSlug: "Donkey_(Shrek)", hint: "Nonstop-talking waffle-making sidekick", mediaType: "animation" },
      { name: "Chandler Bing", origin: "Friends", wikiSlug: "Chandler_Bing", hint: "Sarcastic Manhattan roommate cracking jokes when nervous", mediaType: "tv" },
      { name: "Michael Scott", origin: "The Office", wikiSlug: "Michael_Scott_(The_Office)", hint: "Cringe-comedy World's Best Boss at Dunder Mifflin", mediaType: "tv" },
      { name: "Captain Jack Sparrow", origin: "Pirates of the Caribbean", wikiSlug: "Jack_Sparrow", hint: "Stumbling, quick-witted pirate captain", mediaType: "movies" },
      { name: "Olaf", origin: "Frozen / Disney", wikiSlug: "Olaf_(Frozen)", hint: "Clueless snowman dreaming of sunbathing in summer", mediaType: "animation" },
      { name: "Kronk", origin: "The Emperor's New Groove", wikiSlug: "Kronk_(The_Emperor%27s_New_Groove)", hint: "Spinach-puff-baking henchman fluent in squirrel", mediaType: "animation" },
      { name: "Goofy", origin: "Disney", wikiSlug: "Goofy", hint: "Clumsy tall cartoon dog literally named Goofy", mediaType: "animation" },
      { name: "Joey Tribbiani", origin: "Friends", wikiSlug: "Joey_Tribbiani", hint: `Lovable actor asking "How you doin'?"`, mediaType: "tv" },
      { name: "Monkey D. Luffy", origin: "One Piece", wikiSlug: "Monkey_D._Luffy", hint: "Carefree rubber pirate captain with a giant grin", mediaType: "anime" },
      { name: "Austin Powers", origin: "Austin Powers", wikiSlug: "Austin_Powers", hint: 'Groovy 1960s spy parody saying "Yeah, baby!"', mediaType: "movies" },
      { name: "Ace Ventura", origin: "Ace Ventura", wikiSlug: "Ace_Ventura", hint: 'Hyperactive pet detective saying "Alrighty then!"', mediaType: "movies" },
      { name: "Waluigi", origin: "Nintendo / Super Mario", wikiSlug: "Waluigi", hint: 'Lanky purple-capped mischief-maker saying "Wah!"', mediaType: "games" },
      { name: "Mr. Bean", origin: "Mr. Bean", wikiSlug: "Mr._Bean", hint: "Nearly silent British physical-comedy disaster magnet", mediaType: "tv" },
      { name: "Dory", origin: "Finding Nemo / Pixar", wikiSlug: "Finding_Nemo", hint: "Cheerfully forgetful blue fish speaking whale", mediaType: "animation" },
      { name: "Patrick Star", origin: "SpongeBob SquarePants", wikiSlug: "Patrick_Star", hint: "Pink starfish living under a rock", mediaType: "animation" }
    ]
  },
  {
    id: "orphans",
    commonalityIds: [215],
    breadth: "broad",
    keywords: ["are orphans", "orphan"],
    trait: "Both characters are orphans.",
    name: "All characters are orphans",
    characters: [
      { name: "Harry Potter", origin: "Harry Potter", wikiSlug: "Harry_Potter_(character)", hint: "Raised under the stairs by the Dursleys after losing his parents", mediaType: "movies" },
      { name: "Batman (Bruce Wayne)", origin: "DC Comics", wikiSlug: "Batman", hint: "Raised by Alfred after losing his parents in Crime Alley", mediaType: "comics" },
      { name: "Spider-Man (Peter Parker)", origin: "Marvel", wikiSlug: "Spider-Man", hint: "Raised in Queens by Uncle Ben and Aunt May", mediaType: "comics" },
      { name: "Superman (Clark Kent)", origin: "DC Comics", wikiSlug: "Superman", hint: "Orphaned by Krypton's destruction and adopted by the Kents", mediaType: "comics" },
      { name: "Cinderella", origin: "Disney / Fairy Tale", wikiSlug: "Cinderella_(Disney_character)", hint: "Left with her cruel stepmother after losing both parents", mediaType: "animation" },
      { name: "Snow White", origin: "Disney / Fairy Tale", wikiSlug: "Snow_White_(Disney_character)", hint: "Orphaned princess fleeing the Evil Queen", mediaType: "animation" },
      { name: "Oliver Twist", origin: "Charles Dickens", wikiSlug: "Oliver_Twist_(character)", hint: 'Workhouse orphan asking "Please, sir, I want some more"', mediaType: "books" },
      { name: "Little Orphan Annie", origin: "Annie / Comics", wikiSlug: "Little_Orphan_Annie", hint: "Famous red-haired orphan adopted by Daddy Warbucks", mediaType: "books" },
      { name: "Luke Skywalker", origin: "Star Wars", wikiSlug: "Luke_Skywalker", hint: "Raised on Tatooine by Uncle Owen and Aunt Beru", mediaType: "movies" },
      { name: "Frodo Baggins", origin: "The Lord of the Rings", wikiSlug: "Frodo_Baggins", hint: "Adopted by his cousin Bilbo after losing his parents", mediaType: "movies" },
      { name: "Naruto Uzumaki", origin: "Naruto", wikiSlug: "Naruto_Uzumaki", hint: "Orphaned at birth during the Nine-Tails attack", mediaType: "anime" },
      { name: "Elsa", origin: "Frozen / Disney", wikiSlug: "Elsa_(Frozen)", hint: "Lost her king and queen parents in a shipwreck", mediaType: "animation" },
      { name: "Tarzan", origin: "Edgar Rice Burroughs / Disney", wikiSlug: "Tarzan", hint: "Orphaned in the jungle and raised by gorillas", mediaType: "animation" },
      { name: "Mowgli", origin: "The Jungle Book", wikiSlug: "Mowgli", hint: "Man-cub raised by wolves in the Indian jungle", mediaType: "books" },
      { name: "James Bond", origin: "007 / Ian Fleming", wikiSlug: "James_Bond", hint: "Orphaned at age eleven after a climbing accident", mediaType: "movies" },
      { name: "Jane Eyre", origin: "Charlotte Bront\xEB", wikiSlug: "Jane_Eyre_(character)", hint: "Fiercely independent orphan who becomes governess at Thornfield", mediaType: "books" },
      { name: "Lilo Pelekai", origin: "Lilo & Stitch / Disney", wikiSlug: "Lilo_%26_Stitch", hint: "Hawaiian girl raised by her older sister Nani", mediaType: "animation" },
      { name: "Anne Shirley", origin: "Anne of Green Gables", wikiSlug: "Anne_Shirley", hint: "Orphan sent by mistake to Matthew and Marilla Cuthbert", mediaType: "books" },
      { name: "Aladdin", origin: "Aladdin / Disney", wikiSlug: "Aladdin_(Disney_character)", hint: "Street-smart orphan of Agrabah who finds a magic lamp", mediaType: "animation" },
      { name: "Ellie", origin: "The Last of Us", wikiSlug: "Ellie_(The_Last_of_Us)", hint: "Orphan raised in a Boston quarantine military school", mediaType: "games" }
    ]
  },
  {
    id: "famously-strong",
    commonalityIds: [216],
    breadth: "broad",
    keywords: ["famously strong or muscular", "super strength", "strong or muscular"],
    trait: "Both characters are famously strong or muscular.",
    name: "All characters are famously strong or muscular",
    characters: [
      { name: "Hulk", origin: "Marvel", wikiSlug: "Hulk", hint: "Green giant whose strength grows with his rage", mediaType: "comics" },
      { name: "Superman", origin: "DC Comics", wikiSlug: "Superman", hint: "Man of Steel able to lift planets and bend steel", mediaType: "comics" },
      { name: "Thor", origin: "Marvel", wikiSlug: "Thor_(Marvel_Comics)", hint: "Asgardian God of Thunder wielding Mjolnir", mediaType: "comics" },
      { name: "Hercules", origin: "Greek Mythology / Disney", wikiSlug: "Heracles", hint: "Mythic demigod who completed twelve superhuman labors", mediaType: "books" },
      { name: "Goku", origin: "Dragon Ball", wikiSlug: "Goku", hint: "Saiyan martial artist training under extreme gravity", mediaType: "anime" },
      { name: "Popeye the Sailor", origin: "E. C. Segar", wikiSlug: "Popeye", hint: "Huge-forearmed sailor powered by spinach", mediaType: "comics" },
      { name: "Mr. Incredible", origin: "The Incredibles / Pixar", wikiSlug: "Mr._Incredible", hint: "Superhero who bench-presses train cars", mediaType: "animation" },
      { name: "Wonder Woman", origin: "DC Comics", wikiSlug: "Wonder_Woman", hint: "Demigod Amazonian champion with titanic strength", mediaType: "comics" },
      { name: "Wreck-It Ralph", origin: "Wreck-It Ralph / Disney", wikiSlug: "Wreck-It_Ralph", hint: "Giant-handed arcade bruiser smashing brick buildings", mediaType: "animation" },
      { name: "Shrek", origin: "DreamWorks", wikiSlug: "Shrek_(character)", hint: "Towering swamp ogre who tosses knights effortlessly", mediaType: "animation" },
      { name: "Kratos", origin: "God of War", wikiSlug: "Kratos_(God_of_War)", hint: "Spartan god-slayer who flips massive temples", mediaType: "games" },
      { name: "Captain America", origin: "Marvel", wikiSlug: "Captain_America", hint: "Super-soldier who holds back a helicopter with his bare hands", mediaType: "comics" },
      { name: "All Might", origin: "My Hero Academia", wikiSlug: "All_Might", hint: "Towering hero whose punches change the weather", mediaType: "anime" },
      { name: "Luisa Madrigal", origin: "Encanto / Disney", wikiSlug: "Encanto", hint: "Super-strong sister carrying donkeys and churches", mediaType: "animation" },
      { name: "Donkey Kong", origin: "Nintendo", wikiSlug: "Donkey_Kong_(character)", hint: "Powerhouse gorilla who once punched the moon", mediaType: "games" },
      { name: "Thanos", origin: "Marvel", wikiSlug: "Thanos", hint: "Titan warlord who overpowered the Hulk hand-to-hand", mediaType: "comics" },
      { name: "Bane", origin: "DC Comics", wikiSlug: "Bane_(DC_Comics)", hint: "Venom-enhanced titan who broke Batman", mediaType: "comics" },
      { name: "Master Chief", origin: "Halo", wikiSlug: "Master_Chief_(Halo)", hint: "Genetically augmented Spartan super-soldier", mediaType: "games" },
      { name: "Saitama", origin: "One Punch Man", wikiSlug: "One-Punch_Man", hint: "Hero who defeats every monster in one punch", mediaType: "anime" },
      { name: "John Cena", origin: "WWE / Pop Culture", wikiSlug: "John_Cena", hint: "Muscular wrestling champion you supposedly can't see", mediaType: "real_world" }
    ]
  },
  {
    id: "wear-red",
    commonalityIds: [217],
    breadth: "broad",
    keywords: ["famously wear red", "wear red"],
    trait: "Both characters famously wear red.",
    name: "All characters famously wear red",
    characters: [
      { name: "Mario", origin: "Nintendo / Super Mario", wikiSlug: "Mario", hint: "Hero in his signature red cap and red shirt", mediaType: "games" },
      { name: "Spider-Man", origin: "Marvel", wikiSlug: "Spider-Man", hint: "Web-slinger in his iconic red-and-blue suit", mediaType: "comics" },
      { name: "Iron Man", origin: "Marvel", wikiSlug: "Iron_Man", hint: "Armored hero in hot-rod red and gold titanium", mediaType: "comics" },
      { name: "Deadpool", origin: "Marvel", wikiSlug: "Deadpool", hint: "Mercenary in a full red-and-black tactical suit", mediaType: "comics" },
      { name: "Santa Claus", origin: "Folklore / Pop Culture", wikiSlug: "Santa_Claus", hint: "Iconic fur-trimmed red velvet suit and hat", mediaType: "books" },
      { name: "Winnie the Pooh", origin: "Disney / A. A. Milne", wikiSlug: "Winnie-the-Pooh", hint: "Golden bear wearing his classic short red shirt", mediaType: "animation" },
      { name: "The Flash", origin: "DC Comics", wikiSlug: "Flash_(Barry_Allen)", hint: "Scarlet Speedster in a bright red lightning suit", mediaType: "comics" },
      { name: "Carmen Sandiego", origin: "Carmen Sandiego", wikiSlug: "Carmen_Sandiego_(character)", hint: "Master thief in a sweeping red trench coat and fedora", mediaType: "games" },
      { name: "Mickey Mouse", origin: "Disney", wikiSlug: "Mickey_Mouse", hint: "Famous mouse wearing bright red two-button shorts", mediaType: "animation" },
      { name: "Little Red Riding Hood", origin: "Fairy Tale / Folklore", wikiSlug: "Little_Red_Riding_Hood", hint: "Woodland traveler famous for her scarlet hooded cloak", mediaType: "books" },
      { name: "Daredevil", origin: "Marvel", wikiSlug: "Daredevil_(Marvel_Comics_character)", hint: "Crimson-armored protector of Hell's Kitchen", mediaType: "comics" },
      { name: "Monkey D. Luffy", origin: "One Piece", wikiSlug: "Monkey_D._Luffy", hint: "Straw Hat captain in his classic open red vest", mediaType: "anime" },
      { name: "Scarlet Witch", origin: "Marvel", wikiSlug: "Scarlet_Witch", hint: "Chaos-magic sorceress in crimson coat and tiara", mediaType: "comics" },
      { name: "Mr. Incredible", origin: "The Incredibles / Pixar", wikiSlug: "Mr._Incredible", hint: "Superhero wearing his bold red-and-black uniform", mediaType: "animation" },
      { name: "Where's Waldo", origin: "Where's Waldo? / Martin Handford", wikiSlug: "Where's_Wally%3F", hint: "Hard-to-spot traveler in red-and-white stripes", mediaType: "books" },
      { name: "Ash Ketchum", origin: "Pokemon", wikiSlug: "Ash_Ketchum", hint: "Pokemon trainer in his signature red baseball cap", mediaType: "anime" },
      { name: "Paddington Bear", origin: "Michael Bond", wikiSlug: "Paddington_Bear", hint: "Polite bear wearing a bright red bush hat", mediaType: "books" },
      { name: "Kratos", origin: "God of War", wikiSlug: "Kratos_(God_of_War)", hint: "Spartan warrior marked by bold crimson war markings", mediaType: "games" },
      { name: "Doctor Strange", origin: "Marvel", wikiSlug: "Doctor_Strange", hint: "Sorcerer Supreme wearing the red Cloak of Levitation", mediaType: "comics" },
      { name: "Ronald McDonald", origin: "McDonald's / Brand Mascot", wikiSlug: "Ronald_McDonald", hint: "Clown mascot with bright red hair, shoes, and stripes", mediaType: "real_world" }
    ]
  },
  {
    id: "famous-leaders",
    commonalityIds: [218],
    breadth: "broad",
    keywords: ["leaders, captains, or bosses", "famous leaders"],
    trait: "Both characters are leaders, captains, or bosses.",
    name: "All characters are leaders, captains, or bosses",
    characters: [
      { name: "Captain America", origin: "Marvel", wikiSlug: "Captain_America", hint: "Field leader of the Avengers", mediaType: "comics" },
      { name: "Captain Jack Sparrow", origin: "Pirates of the Caribbean", wikiSlug: "Jack_Sparrow", hint: "Captain of the Black Pearl", mediaType: "movies" },
      { name: "Captain Jean-Luc Picard", origin: "Star Trek: The Next Generation", wikiSlug: "Jean-Luc_Picard", hint: "Commanding officer of the USS Enterprise-D", mediaType: "tv" },
      { name: "Captain James T. Kirk", origin: "Star Trek", wikiSlug: "James_T._Kirk", hint: "Bold starship captain of the original Enterprise", mediaType: "tv" },
      { name: "Optimus Prime", origin: "Transformers", wikiSlug: "Optimus_Prime", hint: "Noble commander of the Autobots", mediaType: "animation" },
      { name: "Aragorn", origin: "The Lord of the Rings", wikiSlug: "Aragorn", hint: "Warrior king leading the armies of Men", mediaType: "movies" },
      { name: "Princess Leia Organa", origin: "Star Wars", wikiSlug: "Princess_Leia", hint: "General and commander of the Rebel Alliance", mediaType: "movies" },
      { name: "Cyclops (Scott Summers)", origin: "Marvel / X-Men", wikiSlug: "Cyclops_(Marvel_Comics)", hint: "Tactical field leader of the X-Men", mediaType: "comics" },
      { name: "Monkey D. Luffy", origin: "One Piece", wikiSlug: "Monkey_D._Luffy", hint: "Captain of the Straw Hat Pirates", mediaType: "anime" },
      { name: "Daenerys Targaryen", origin: "Game of Thrones", wikiSlug: "Daenerys_Targaryen", hint: "Queen leading armies and three dragons across Essos", mediaType: "tv" },
      { name: "Leonardo", origin: "Teenage Mutant Ninja Turtles", wikiSlug: "Leonardo_(Teenage_Mutant_Ninja_Turtles)", hint: "Disciplined leader of the four Ninja Turtles", mediaType: "comics" },
      { name: "Michael Scott", origin: "The Office", wikiSlug: "Michael_Scott_(The_Office)", hint: "Regional Manager of Dunder Mifflin Scranton", mediaType: "tv" },
      { name: "Ted Lasso", origin: "Ted Lasso", wikiSlug: "Ted_Lasso_(character)", hint: "Head coach leading AFC Richmond", mediaType: "tv" },
      { name: "King Arthur", origin: "Arthurian Legend", wikiSlug: "King_Arthur", hint: "Leader of the Knights of the Round Table", mediaType: "books" },
      { name: "Cleopatra", origin: "Ancient Egypt / History", wikiSlug: "Cleopatra", hint: "Ruler and strategist of ancient Egypt", mediaType: "real_world" },
      { name: "Napoleon Bonaparte", origin: "French Empire / History", wikiSlug: "Napoleon", hint: "Military commander and Emperor of the French", mediaType: "real_world" },
      { name: "Nick Fury", origin: "Marvel", wikiSlug: "Nick_Fury", hint: "Eyepatch-wearing Director of S.H.I.E.L.D.", mediaType: "comics" },
      { name: "Miranda Priestly", origin: "The Devil Wears Prada", wikiSlug: "Miranda_Priestly", hint: "Commanding editor-in-chief of Runway magazine", mediaType: "movies" },
      { name: "Commander Shepard", origin: "Mass Effect", wikiSlug: "Commander_Shepard", hint: "Normandy captain uniting the galaxy against the Reapers", mediaType: "games" },
      { name: "Mufasa", origin: "The Lion King / Disney", wikiSlug: "Mufasa", hint: "Respected ruler of the Pride Lands", mediaType: "animation" }
    ]
  },
  {
    id: "robots-aliens-monsters",
    commonalityIds: [219],
    breadth: "broad",
    keywords: ["robots, aliens, or monsters"],
    trait: "Both characters are robots, aliens, or monsters.",
    name: "All characters are robots, aliens, or monsters",
    characters: [
      { name: "WALL-E", origin: "Pixar", wikiSlug: "WALL-E_(character)", hint: "Expressive trash-compacting robot left on Earth", mediaType: "animation" },
      { name: "R2-D2", origin: "Star Wars", wikiSlug: "R2-D2", hint: "Beeping astromech droid from Star Wars", mediaType: "movies" },
      { name: "C-3PO", origin: "Star Wars", wikiSlug: "C-3PO", hint: "Anxious golden protocol droid", mediaType: "movies" },
      { name: "Optimus Prime", origin: "Transformers", wikiSlug: "Optimus_Prime", hint: "Alien robot truck leading the Autobots", mediaType: "animation" },
      { name: "Bender", origin: "Futurama", wikiSlug: "Bender_(Futurama)", hint: "Wisecracking bending-unit robot of the 31st century", mediaType: "animation" },
      { name: "The Terminator (T-800)", origin: "The Terminator", wikiSlug: "The_Terminator_(character)", hint: "Cybernetic android from 2029", mediaType: "movies" },
      { name: "E.T. the Extra-Terrestrial", origin: "E.T. (1982)", wikiSlug: "E.T._the_Extra-Terrestrial_(character)", hint: "Gentle glowing-fingered visitor wanting to phone home", mediaType: "movies" },
      { name: "Stitch", origin: "Lilo & Stitch / Disney", wikiSlug: "Stitch_(Lilo_%26_Stitch)", hint: "Blue genetic alien experiment", mediaType: "animation" },
      { name: "Yoda", origin: "Star Wars", wikiSlug: "Yoda", hint: "Ancient green alien Jedi Master", mediaType: "movies" },
      { name: "Chewbacca", origin: "Star Wars", wikiSlug: "Chewbacca", hint: "Towering furry Wookiee co-pilot", mediaType: "movies" },
      { name: "Superman", origin: "DC Comics", wikiSlug: "Superman", hint: "Kryptonian alien raised in Kansas", mediaType: "comics" },
      { name: "Goku", origin: "Dragon Ball", wikiSlug: "Goku", hint: "Saiyan alien warrior sent to Earth as an infant", mediaType: "anime" },
      { name: "Shrek", origin: "DreamWorks", wikiSlug: "Shrek_(character)", hint: "Big green swamp ogre", mediaType: "animation" },
      { name: "Sulley", origin: "Monsters, Inc. / Pixar", wikiSlug: "Sulley_(Monsters,_Inc.)", hint: "Blue-furred top scarer of Monstropolis", mediaType: "animation" },
      { name: "Mike Wazowski", origin: "Monsters, Inc. / Pixar", wikiSlug: "Mike_Wazowski", hint: "One-eyed lime-green comedian monster", mediaType: "animation" },
      { name: "Godzilla", origin: "Toho", wikiSlug: "Godzilla", hint: "Atomic-breath King of the Monsters", mediaType: "movies" },
      { name: "Frankenstein's Monster", origin: "Mary Shelley", wikiSlug: "Frankenstein%27s_monster", hint: "Stitched-together creature brought to life by lightning", mediaType: "books" },
      { name: "Groot", origin: "Marvel / Guardians of the Galaxy", wikiSlug: "Groot", hint: 'Tree-like alien declaring "I am Groot"', mediaType: "comics" },
      { name: "Baymax", origin: "Big Hero 6 / Disney", wikiSlug: "Baymax", hint: "Huggable inflatable healthcare robot", mediaType: "animation" },
      { name: "Mega Man", origin: "Capcom", wikiSlug: "Mega_Man_(character)", hint: "Blue arm-cannon robot hero", mediaType: "games" }
    ]
  },
  {
    id: "musical-singers",
    commonalityIds: [220],
    breadth: "broad",
    keywords: ["musical or famous for singing", "famous for singing"],
    trait: "Both characters are musical or famous for singing.",
    name: "All characters are musical or famous for singing",
    characters: [
      { name: "Elsa", origin: "Frozen / Disney", wikiSlug: "Elsa_(Frozen)", hint: 'Ice queen belting out "Let It Go"', mediaType: "animation" },
      { name: "Ariel", origin: "The Little Mermaid / Disney", wikiSlug: "Ariel_(The_Little_Mermaid)", hint: "Mermaid whose enchanting singing voice Ursula steals", mediaType: "animation" },
      { name: "Elvis Presley", origin: "Pop Music / History", wikiSlug: "Elvis_Presley", hint: "The King of Rock and Roll", mediaType: "real_world" },
      { name: "Taylor Swift", origin: "Pop Music / Celebrity", wikiSlug: "Taylor_Swift", hint: "Chart-topping singer-songwriter of the Eras Tour", mediaType: "real_world" },
      { name: "Freddie Mercury", origin: "Queen / Rock Music", wikiSlug: "Freddie_Mercury", hint: 'Legendary frontman behind "Bohemian Rhapsody"', mediaType: "real_world" },
      { name: "Dolly Parton", origin: "Country Music / Celebrity", wikiSlug: "Dolly_Parton", hint: 'Country music legend who wrote "Jolene" and "9 to 5"', mediaType: "real_world" },
      { name: "Beyonc\xE9", origin: "Pop Music / Celebrity", wikiSlug: "Beyonc%C3%A9", hint: "Global superstar vocalist and performer", mediaType: "real_world" },
      { name: "John Lennon", origin: "The Beatles / History", wikiSlug: "John_Lennon", hint: 'Beatles co-founder who wrote "Imagine"', mediaType: "real_world" },
      { name: "Wolfgang Amadeus Mozart", origin: "Classical Music / History", wikiSlug: "Wolfgang_Amadeus_Mozart", hint: "Prodigious Austrian classical composer", mediaType: "real_world" },
      { name: "Moana", origin: "Moana / Disney", wikiSlug: "Moana_(character)", hint: `Ocean voyager singing "How Far I'll Go"`, mediaType: "animation" },
      { name: "Jack Skellington", origin: "The Nightmare Before Christmas", wikiSlug: "Jack_Skellington", hint: `Pumpkin King singing "What's This?"`, mediaType: "animation" },
      { name: "Jigglypuff", origin: "Pokemon", wikiSlug: "Jigglypuff", hint: "Pink balloon Pokemon whose lullaby puts everyone to sleep", mediaType: "anime" },
      { name: "Brook", origin: "One Piece", wikiSlug: "Brook_(One_Piece)", hint: "Violin-playing skeleton musician of the Straw Hats", mediaType: "anime" },
      { name: "Kermit the Frog", origin: "The Muppets", wikiSlug: "Kermit_the_Frog", hint: 'Banjo-strumming frog singing "Rainbow Connection"', mediaType: "animation" },
      { name: "Mary Poppins", origin: "Mary Poppins", wikiSlug: "Mary_Poppins_(character)", hint: 'Magical nanny singing "A Spoonful of Sugar"', mediaType: "movies" },
      { name: "Dewey Finn", origin: "School of Rock", wikiSlug: "School_of_Rock", hint: "Substitute teacher turning his class into a rock band", mediaType: "movies" },
      { name: "Hannah Montana", origin: "Disney Channel", wikiSlug: "Hannah_Montana_(character)", hint: "Teen pop sensation living a secret rockstar life", mediaType: "tv" },
      { name: "The Phantom of the Opera", origin: "Gaston Leroux / Musical", wikiSlug: "The_Phantom_of_the_Opera_(character)", hint: "Masked musical genius of the Paris Opera House", mediaType: "books" },
      { name: "Hatsune Miku", origin: "Vocaloid / Anime", wikiSlug: "Hatsune_Miku", hint: "Teal-twintailed virtual pop idol singer", mediaType: "anime" },
      { name: "Miguel Rivera", origin: "Coco / Pixar", wikiSlug: "Coco_(2017_film)", hint: "Guitar-playing boy journeying through the Land of the Dead", mediaType: "animation" }
    ]
  },
  {
    id: "disney-or-pixar",
    commonalityIds: [221],
    breadth: "broad",
    requiredMedia: ["animation"],
    keywords: ["from disney or pixar", "disney or pixar"],
    trait: "Both characters are from Disney or Pixar.",
    name: "All characters are from Disney or Pixar",
    characters: [
      { name: "Mickey Mouse", origin: "Disney", wikiSlug: "Mickey_Mouse", hint: "Iconic mouse mascot of Disney", mediaType: "animation" },
      { name: "Elsa", origin: "Frozen / Disney", wikiSlug: "Elsa_(Frozen)", hint: "Snow Queen of Arendelle", mediaType: "animation" },
      { name: "Simba", origin: "The Lion King / Disney", wikiSlug: "Simba", hint: "Lion king of Pride Rock", mediaType: "animation" },
      { name: "Sheriff Woody", origin: "Toy Story / Pixar", wikiSlug: "Sheriff_Woody", hint: "Loyal pull-string cowboy toy", mediaType: "animation" },
      { name: "Buzz Lightyear", origin: "Toy Story / Pixar", wikiSlug: "Buzz_Lightyear", hint: "Space Ranger action figure", mediaType: "animation" },
      { name: "Ariel", origin: "The Little Mermaid / Disney", wikiSlug: "Ariel_(The_Little_Mermaid)", hint: "Curiosity-filled mermaid princess", mediaType: "animation" },
      { name: "Belle", origin: "Beauty and the Beast / Disney", wikiSlug: "Belle_(Beauty_and_the_Beast)", hint: "Book-loving heroine in the enchanted castle", mediaType: "animation" },
      { name: "Genie", origin: "Aladdin / Disney", wikiSlug: "Genie_(Disney)", hint: "Wish-granting blue spirit of the lamp", mediaType: "animation" },
      { name: "Stitch", origin: "Lilo & Stitch / Disney", wikiSlug: "Stitch_(Lilo_%26_Stitch)", hint: "Mischievous blue alien in Hawaii", mediaType: "animation" },
      { name: "WALL-E", origin: "WALL-E / Pixar", wikiSlug: "WALL-E_(character)", hint: "Trash-compacting romantic robot", mediaType: "animation" },
      { name: "Remy", origin: "Ratatouille / Pixar", wikiSlug: "Remy_(Ratatouille)", hint: "Parisian rat with culinary genius", mediaType: "animation" },
      { name: "Dory", origin: "Finding Nemo / Pixar", wikiSlug: "Finding_Nemo", hint: "Optimistic forgetful blue tang fish", mediaType: "animation" },
      { name: "Mulan", origin: "Mulan / Disney", wikiSlug: "Mulan_(Disney_character)", hint: "Warrior who saves China in her father's place", mediaType: "animation" },
      { name: "Moana", origin: "Moana / Disney", wikiSlug: "Moana_(character)", hint: "Polynesian wayfinder crossing the ocean", mediaType: "animation" },
      { name: "Lightning McQueen", origin: "Cars / Pixar", wikiSlug: "Lightning_McQueen", hint: 'Red #95 race car shouting "Ka-chow!"', mediaType: "animation" },
      { name: "Mr. Incredible", origin: "The Incredibles / Pixar", wikiSlug: "Mr._Incredible", hint: "Super-strong dad Bob Parr", mediaType: "animation" },
      { name: "Olaf", origin: "Frozen / Disney", wikiSlug: "Olaf_(Frozen)", hint: "Cheerful snowman who loves warm hugs", mediaType: "animation" },
      { name: "Winnie the Pooh", origin: "Disney", wikiSlug: "Winnie-the-Pooh", hint: "Honey-loving bear of the Hundred Acre Wood", mediaType: "animation" },
      { name: "Baymax", origin: "Big Hero 6 / Disney", wikiSlug: "Baymax", hint: "Inflatable healthcare robot companion", mediaType: "animation" },
      { name: "Maleficent", origin: "Sleeping Beauty / Disney", wikiSlug: "Maleficent", hint: "Horned dark fairy who turns into a dragon", mediaType: "animation" }
    ]
  },
  {
    id: "wear-yellow",
    commonalityIds: [222],
    breadth: "broad",
    keywords: ["are yellow or famously wear yellow", "yellow"],
    trait: "Both characters are yellow or famously wear yellow.",
    name: "All characters are yellow or famously wear yellow",
    characters: [
      { name: "Pikachu", origin: "Pokemon", wikiSlug: "Pikachu", hint: "Electric yellow mouse Pokemon", mediaType: "anime" },
      { name: "SpongeBob SquarePants", origin: "Nickelodeon", wikiSlug: "SpongeBob_SquarePants_(character)", hint: "Square yellow sea sponge living in a pineapple", mediaType: "animation" },
      { name: "Homer Simpson", origin: "The Simpsons", wikiSlug: "Homer_Simpson", hint: "Yellow-skinned Springfield nuclear inspector", mediaType: "animation" },
      { name: "Bart Simpson", origin: "The Simpsons", wikiSlug: "Bart_Simpson", hint: "Spiky-haired yellow skateboard prankster", mediaType: "animation" },
      { name: "Winnie the Pooh", origin: "Disney", wikiSlug: "Winnie-the-Pooh", hint: "Golden-yellow honey-loving bear", mediaType: "animation" },
      { name: "Big Bird", origin: "Sesame Street", wikiSlug: "Big_Bird", hint: "Eight-foot-tall bright yellow canary on Sesame Street", mediaType: "animation" },
      { name: "Pac-Man", origin: "Pac-Man / Bandai Namco", wikiSlug: "Pac-Man", hint: "Circular yellow arcade icon chomping dots", mediaType: "games" },
      { name: "Kevin the Minion", origin: "Despicable Me", wikiSlug: "Minions_(Despicable_Me)", hint: "Goggle-wearing yellow henchman in denim overalls", mediaType: "animation" },
      { name: "Charlie Brown", origin: "Peanuts / Charles M. Schulz", wikiSlug: "Charlie_Brown", hint: "Kid wearing a yellow shirt with a black zigzag stripe", mediaType: "comics" },
      { name: "Belle", origin: "Beauty and the Beast / Disney", wikiSlug: "Belle_(Beauty_and_the_Beast)", hint: "Famous for her iconic golden-yellow ballgown", mediaType: "animation" },
      { name: "Wolverine", origin: "Marvel / X-Men", wikiSlug: "Wolverine_(character)", hint: "Adamantium-clawed X-Man in his classic yellow-and-blue suit", mediaType: "comics" },
      { name: "Tweety Bird", origin: "Looney Tunes", wikiSlug: "Tweety", hint: "Little yellow canary dodging Sylvester the cat", mediaType: "animation" },
      { name: "Jake the Dog", origin: "Adventure Time", wikiSlug: "Jake_the_Dog", hint: "Shapeshifting golden-yellow bulldog", mediaType: "animation" },
      { name: "Arthur Read", origin: "Arthur / PBS", wikiSlug: "Arthur_Read", hint: "Bespectacled aardvark in a bright yellow sweater", mediaType: "animation" },
      { name: "Scorpion", origin: "Mortal Kombat", wikiSlug: "Scorpion_(Mortal_Kombat)", hint: 'Yellow-clad ninja shouting "Get over here!"', mediaType: "games" },
      { name: "The Bride (Beatrix Kiddo)", origin: "Kill Bill", wikiSlug: "The_Bride_(Kill_Bill)", hint: "Katana-wielding avenger in a yellow tracksuit", mediaType: "movies" },
      { name: "The Man with the Yellow Hat", origin: "Curious George", wikiSlug: "Curious_George", hint: "Caretaker dressed head-to-toe in bright yellow", mediaType: "books" },
      { name: "Woodstock", origin: "Peanuts / Charles M. Schulz", wikiSlug: "Woodstock_(Peanuts)", hint: "Tiny yellow bird best friend of Snoopy", mediaType: "comics" },
      { name: "Wario", origin: "Nintendo / Super Mario", wikiSlug: "Wario", hint: "Mustachioed rival in a yellow cap and shirt", mediaType: "games" }
    ]
  }
];

// src/data/verifiedCharacterSets.ts
var LEGACY_BROAD_CATEGORY_IDS = /* @__PURE__ */ new Set([
  "glasses-spectacles-goggles",
  "iconic-hats",
  "bald-hairless",
  "masks-helmets-disguises",
  "sleuths-and-detectives",
  "magic-wizards-witches",
  "fathers",
  "food-culinary",
  "green-design",
  "blue-design",
  "legendary-weapons",
  "scars-eyepatches",
  "animal-companions",
  "iconic-capes-cloaks",
  "canonical-romance",
  "iconic-vehicles",
  "morally-grey-antiheroes",
  "redeemed-villains",
  "resurrected-characters",
  "brand-mascots",
  "food-obsessed",
  "mad-scientists",
  "white-gloves",
  "purple-pink-design",
  "aquatic-underwater",
  "purely-evil-villains",
  "ghosts-spirits",
  "emotional-androids",
  "vampires",
  "aliens-on-earth",
  "secret-identities",
  "signature-laugh",
  "comic-relief-sidekicks",
  "famous-catchphrase",
  "politicians",
  "city-protectors",
  "shapeshifters",
  "horns-wings-appendages"
]);
var BASE_VERIFIED_CATEGORIES = [
  {
    id: "glasses-spectacles-goggles",
    commonalityIds: [72],
    keywords: ["oversized glasses", "spectacles", "goggles"],
    trait: "Both characters wear prominent, oversized glasses, spectacles, or goggles.",
    name: "All characters wear glasses, spectacles, or goggles",
    characters: [
      { name: "Harry Potter", origin: "Harry Potter", wikiSlug: "Harry_Potter_(character)", hint: "The Boy Who Lived with round spectacles", traitVerification: "Wears iconic round wire-rimmed glasses throughout all stories" },
      { name: "Velma Dinkley", origin: "Scooby-Doo", wikiSlug: "Velma_Dinkley", hint: `Mystery Inc. genius: "My glasses! I can't see without my glasses!"`, traitVerification: "Famous for thick square black-rimmed glasses" },
      { name: "Clark Kent", origin: "DC Comics", wikiSlug: "Clark_Kent", hint: "Daily Planet reporter disguising Superman with glasses", traitVerification: "Wears horn-rimmed eyeglasses as his signature mild-mannered disguise" },
      { name: "Edna Mode", origin: "The Incredibles", wikiSlug: "Edna_Mode", hint: 'Legendary superhero suit designer: "No capes!"', traitVerification: "Wears oversized circular black spectacles" },
      { name: "Doc Brown", origin: "Back to the Future", wikiSlug: "Doc_Brown", hint: "Eccentric inventor of the time-traveling DeLorean", traitVerification: "Wears futuristic silver wraparound goggles and glasses" },
      { name: "Walter White", origin: "Breaking Bad", wikiSlug: "Walter_White_(Breaking_Bad)", hint: "Chemistry teacher turned methamphetamine kingpin", traitVerification: "Wears wire-rimmed prescription glasses" },
      { name: "Cyclops (Scott Summers)", origin: "Marvel / X-Men", wikiSlug: "Cyclops_(Marvel_Comics)", hint: "X-Men leader who must wear ruby-quartz eyewear", traitVerification: "Wears special ruby-quartz glasses and visor to restrain his optic blasts" },
      { name: "Arthur Read", origin: "Arthur / PBS", wikiSlug: "Arthur_Read", hint: "Beloved aardvark kid with yellow sweater", traitVerification: "Iconic round wire-rimmed glasses on his face" },
      { name: "Where's Waldo", origin: "Where's Waldo? / Martin Handford", wikiSlug: "Where's_Wally%3F", hint: "Globe-traveling wanderer in striped red shirt", traitVerification: "Always wears round black glasses and bobble hat" },
      { name: "Albus Dumbledore", origin: "Harry Potter", wikiSlug: "Albus_Dumbledore", hint: "Hogwarts Headmaster with half-moon spectacles", traitVerification: "Known for peering over half-moon spectacles" },
      { name: "Milhouse Van Houten", origin: "The Simpsons", wikiSlug: "Milhouse_Van_Houten", hint: "Bart Simpson's best friend with blue hair", traitVerification: "Wears thick red-framed glasses" },
      { name: "Simon Seville", origin: "Alvin and the Chipmunks", wikiSlug: "Alvin_and_the_Chipmunks", hint: "The tall, intellectual chipmunk in blue", traitVerification: "Wears round black eyeglasses" },
      { name: "Steve Urkel", origin: "Family Matters", wikiSlug: "Steve_Urkel", hint: 'Nerdy neighbor: "Did I do that?"', traitVerification: "Wears oversized tortoise-shell glasses with a strap" },
      { name: "Carl Wheezer", origin: "The Adventures of Jimmy Neutron", wikiSlug: "Jimmy_Neutron", hint: "Allergic, llama-obsessed sidekick", traitVerification: "Wears round wire spectacles" },
      { name: "Egon Spengler", origin: "Ghostbusters", wikiSlug: "Egon_Spengler", hint: "Chief science mind of the Ghostbusters", traitVerification: "Wears distinctive oversized round glasses" },
      { name: "Morpheus", origin: "The Matrix", wikiSlug: "Morpheus_(The_Matrix)", hint: "Nebuchadnezzar captain offering red or blue pills", traitVerification: "Wears iconic frameless clip-on dark sunglasses" },
      { name: "Austin Powers", origin: "Austin Powers", wikiSlug: "Austin_Powers", hint: "International Man of Mystery", traitVerification: "Wears thick black horn-rimmed 1960s glasses" },
      { name: "Professor Farnsworth", origin: "Futurama", wikiSlug: "Professor_Farnsworth", hint: 'Planet Express owner: "Good news, everyone!"', traitVerification: "Wears extremely thick circular spectacles" },
      { name: "Roz", origin: "Monsters, Inc.", wikiSlug: "Monsters,_Inc.", hint: 'Slug administrator: "Always watching, Wazowski"', traitVerification: "Wears sharp pointed cat-eye spectacles" },
      { name: "John Lennon", origin: "The Beatles / History", wikiSlug: "John_Lennon", hint: "Legendary songwriter and peace icon", traitVerification: "Famous worldwide for his iconic round wire granny glasses" },
      { name: "Tina Belcher", origin: "Bob's Burgers", wikiSlug: "Tina_Belcher", hint: "Eldest Belcher sibling who loves horses and zombies", traitVerification: "Wears thick black rectangular glasses" },
      { name: "Daria Morgendorffer", origin: "Daria / MTV", wikiSlug: "Daria_Morgendorffer", hint: "Cynical, deadpan teenage observer of Lawndale", traitVerification: "Wears round black spectacles" },
      { name: "Dexter", origin: "Dexter's Laboratory", wikiSlug: "Dexter%27s_Laboratory", hint: "Boy genius with secret subterranean facility", traitVerification: "Wears wide black rectangular glasses" },
      { name: "Dwight Schrute", origin: "The Office", wikiSlug: "Dwight_Schrute", hint: "Assistant to the Regional Manager at Dunder Mifflin", traitVerification: "Wears classic metal aviator eyeglasses" },
      { name: "Geordi La Forge", origin: "Star Trek: The Next Generation", wikiSlug: "Geordi_La_Forge", hint: "Chief Engineer of the USS Enterprise-D", traitVerification: "Wears a specialized VISOR and ocular implants to see" }
    ]
  },
  {
    id: "iconic-hats",
    commonalityIds: [73],
    keywords: ["iconic hat", "fedora", "top hat", "cowboy hat", "wizard hat"],
    trait: "Both characters wear an iconic hat (fedora, top hat, cowboy hat, or wizard hat) that rarely comes off.",
    name: "All characters wear an iconic hat",
    characters: [
      { name: "Indiana Jones", origin: "Indiana Jones", wikiSlug: "Indiana_Jones", hint: "Archaeology professor who braves ancient temples", traitVerification: "Wears his signature brown fedora hat in every adventure" },
      { name: "Gandalf", origin: "The Lord of the Rings", wikiSlug: "Gandalf", hint: "Grey and White wizard guiding Middle-earth", traitVerification: "Wears a pointed blue/grey wizard hat" },
      { name: "Sherlock Holmes", origin: "Arthur Conan Doyle", wikiSlug: "Sherlock_Holmes", hint: "Consulting detective of 221B Baker Street", traitVerification: "Famous for his double-billed deerstalker cap" },
      { name: "Willy Wonka", origin: "Roald Dahl", wikiSlug: "Willy_Wonka", hint: "Eccentric confectioner and factory owner", traitVerification: "Wears an eccentric brown top hat" },
      { name: "The Cat in the Hat", origin: "Dr. Seuss", wikiSlug: "The_Cat_in_the_Hat_(character)", hint: "Mischievous feline visiting on a rainy day", traitVerification: "Wears a tall red-and-white striped stovepipe top hat" },
      { name: "Freddy Krueger", origin: "A Nightmare on Elm Street", wikiSlug: "Freddy_Krueger", hint: "Dream stalker with a bladed glove", traitVerification: "Wears a dirty brown fedora in all dream sequences" },
      { name: "Mario", origin: "Nintendo", wikiSlug: "Mario", hint: "Heroic Italian plumber saving the Mushroom Kingdom", traitVerification: "Wears his famous red peaked cap with an M emblem" },
      { name: "Woody", origin: "Toy Story", wikiSlug: "Sheriff_Woody", hint: "Pull-string cowboy sheriff doll", traitVerification: "Wears an iconic brown stitched cowboy hat" },
      { name: "Monkey D. Luffy", origin: "One Piece", wikiSlug: "Monkey_D._Luffy", hint: "Rubber-powered captain of the Straw Hat Pirates", traitVerification: "Known worldwide by his trademark Straw Hat given by Shanks" },
      { name: "Walter White (Heisenberg)", origin: "Breaking Bad", wikiSlug: "Walter_White_(Breaking_Bad)", hint: "Chemistry teacher turned Albuquerque kingpin", traitVerification: "Wears his black pork pie hat as Heisenberg" },
      { name: "Carmen Sandiego", origin: "Where in the World Is Carmen Sandiego?", wikiSlug: "Carmen_Sandiego_(character)", hint: "World-traveling master thief in red", traitVerification: "Wears an iconic wide-brimmed red fedora" },
      { name: "Abraham Lincoln", origin: "American History", wikiSlug: "Abraham_Lincoln", hint: "16th U.S. President who issued the Emancipation Proclamation", traitVerification: "Historically known for his tall black stovepipe top hat" },
      { name: "Paddington Bear", origin: "Michael Bond", wikiSlug: "Paddington_Bear", hint: "Polite bear from Darkest Peru loving marmalade", traitVerification: "Always wears an iconic battered red bush hat" },
      { name: "Zorro", origin: "Johnston McCulley", wikiSlug: "Zorro", hint: 'Masked California vigilante carving a "Z"', traitVerification: "Wears a black Spanish flat-brimmed cordobes hat" },
      { name: "Captain Jack Sparrow", origin: "Pirates of the Caribbean", wikiSlug: "Jack_Sparrow", hint: "Eccentric pirate captain of the Black Pearl", traitVerification: "Obsessed with his leather pirate tricorn hat" },
      { name: "Mad Hatter", origin: "Alice in Wonderland", wikiSlug: "Hatter_(Alice%27s_Adventures_in_Wonderland)", hint: "Tea-drinking host with price tag 10/6", traitVerification: "Wears an oversized top hat with a 10/6 ticket" },
      { name: "Robin Hood", origin: "English Folklore", wikiSlug: "Robin_Hood", hint: "Outlaw who steals from the rich to give to the poor", traitVerification: "Wears a green bycocket cap with a feather" },
      { name: "Ash Ketchum", origin: "Pokemon", wikiSlug: "Ash_Ketchum", hint: "Trainer striving to be the very best", traitVerification: "Always turns his red-and-white Pokemon League cap backwards" },
      { name: "Inspector Gadget", origin: "Inspector Gadget", wikiSlug: "Inspector_Gadget_(character)", hint: "Cyborg detective with gadgets inside his clothes", traitVerification: "Wears a grey fedora that sprouts helicopter blades" },
      { name: "Slash", origin: "Guns N' Roses", wikiSlug: "Slash_(musician)", hint: "Rock guitar hero known for Sweet Child O' Mine", traitVerification: "Iconic tall black top hat with silver conchos" }
    ]
  },
  {
    id: "bald-hairless",
    commonalityIds: [71],
    keywords: ["completely bald", "lack any head hair"],
    trait: "Both characters are completely bald or lack any head hair by design.",
    name: "All characters are completely bald or lack head hair",
    characters: [
      { name: "Walter White", origin: "Breaking Bad", wikiSlug: "Walter_White_(Breaking_Bad)", hint: "Albuquerque teacher turned kingpin Heisenberg", traitVerification: "Shaves his head completely smooth throughout the series" },
      { name: "Professor X (Charles Xavier)", origin: "Marvel / X-Men", wikiSlug: "Professor_X", hint: "Telepathic founder of the X-Men school", traitVerification: "Canonically completely bald due to his mutant telepathic powers" },
      { name: "Saitama", origin: "One Punch Man", wikiSlug: "One-Punch_Man", hint: "Hero for fun who defeats foes in a single strike", traitVerification: "Lost all his hair from intense physical training" },
      { name: "Lord Voldemort", origin: "Harry Potter", wikiSlug: "Lord_Voldemort", hint: "Dark Lord who created seven Horcruxes", traitVerification: "Reborn with a completely bald, snakelike skull" },
      { name: "Homer Simpson", origin: "The Simpsons", wikiSlug: "Homer_Simpson", hint: "Springfield nuclear safety inspector loving donuts", traitVerification: "Almost completely bald with only two curved hairs" },
      { name: "Gru", origin: "Despicable Me", wikiSlug: "Gru", hint: "Former supervillain father of three girls and Minions", traitVerification: "Character design is completely bald with a sharp nose" },
      { name: "Aang", origin: "Avatar: The Last Airbender", wikiSlug: "Aang", hint: "Air Nomad Avatar who mastered all four elements", traitVerification: "Shaves head bald as an Air Nomad monk with blue arrow tattoo" },
      { name: "Lex Luthor", origin: "DC Comics", wikiSlug: "Lex_Luthor", hint: "Billionaire industrialist archenemy of Superman", traitVerification: "Iconic gleaming bald head in comic book canon" },
      { name: "Captain Jean-Luc Picard", origin: "Star Trek: The Next Generation", wikiSlug: "Jean-Luc_Picard", hint: "Distinguished Starfleet captain of the Enterprise", traitVerification: "Famously bald captain portrayed by Patrick Stewart" },
      { name: "Krillin", origin: "Dragon Ball", wikiSlug: "Krillin", hint: "Goku's loyal lifelong martial arts best friend", traitVerification: "Shaves his head completely bald as an Orin Temple monk" },
      { name: "Dominic Toretto", origin: "Fast & Furious", wikiSlug: "Dominic_Toretto", hint: 'Street racer championing "family" above all', traitVerification: "Played bald by Vin Diesel throughout all movies" },
      { name: "Thanos", origin: "Marvel", wikiSlug: "Thanos", hint: "Mad Titan who gathered the six Infinity Stones", traitVerification: "Titan warlord with a completely hairless purple skull" },
      { name: "Drax the Destroyer", origin: "Marvel / Guardians of the Galaxy", wikiSlug: "Drax_the_Destroyer", hint: "Literal-minded warrior covered in red tattoos", traitVerification: "Completely hairless alien warrior" },
      { name: "Kratos", origin: "God of War", wikiSlug: "Kratos_(God_of_War)", hint: "Spartan warrior who brought down the Greek pantheon", traitVerification: "Completely bald head bearing a red ash tattoo" },
      { name: "Morpheus", origin: "The Matrix", wikiSlug: "Morpheus_(The_Matrix)", hint: "Captain of the Nebuchadnezzar in the real world", traitVerification: "Shaven bald head portrayed by Laurence Fishburne" },
      { name: "Mr. Clean", origin: "Procter & Gamble / Mascot", wikiSlug: "Mr._Clean", hint: "White-shirted cleaning mascot with golden earring", traitVerification: "Legendary shiny bald mascot" },
      { name: "Popeye the Sailor", origin: "E. C. Segar", wikiSlug: "Popeye", hint: 'Spinach-chomping mariner: "I yam what I yam"', traitVerification: "Cartoon sailor with a bald head beneath his white sailor cap" },
      { name: "Charlie Brown", origin: "Peanuts / Charles M. Schulz", wikiSlug: "Charlie_Brown", hint: "Lovable loser who never manages to kick the football", traitVerification: "Character design is almost completely bald with one curl of hair" },
      { name: "Dr. Evil", origin: "Austin Powers", wikiSlug: "Dr._Evil", hint: "Cryogenically frozen mastermind demanding one million dollars", traitVerification: "Completely hairless parody of Blofeld" },
      { name: "Ernst Stavro Blofeld", origin: "James Bond / 007", wikiSlug: "Ernst_Stavro_Blofeld", hint: "SPECTRE mastermind stroking a white Persian cat", traitVerification: "Classic Bond villain depicted with a bald head and facial scar" }
    ]
  },
  {
    id: "masks-helmets-disguises",
    commonalityIds: [4],
    keywords: ["conceal their true face", "behind a mask", "mask, helmet"],
    trait: "Both characters conceal their true face behind a mask, helmet, or heavy disguise.",
    name: "All characters conceal their face behind a mask or helmet",
    characters: [
      { name: "Batman (Bruce Wayne)", origin: "DC Comics", wikiSlug: "Batman", hint: "Dark Knight protecting Gotham City in a black cowl", traitVerification: "Conceals his face behind his signature bat-eared cowl" },
      { name: "Spider-Man (Peter Parker)", origin: "Marvel", wikiSlug: "Spider-Man", hint: "Friendly neighborhood wall-crawler in red and blue", traitVerification: "Wears a full fabric face mask with one-way mirrored lenses" },
      { name: "Darth Vader", origin: "Star Wars", wikiSlug: "Darth_Vader", hint: "Sith Lord breathing through a menacing black apparatus", traitVerification: "Enclosed permanently in a sealed black respirator helmet" },
      { name: "Deadpool (Wade Wilson)", origin: "Marvel", wikiSlug: "Deadpool", hint: "Merc with a mouth who breaks the fourth wall", traitVerification: "Covers his scarred face completely with a red and black fabric mask" },
      { name: "Master Chief", origin: "Halo", wikiSlug: "Master_Chief_(Halo)", hint: "Spartan super-soldier fighting the Covenant", traitVerification: "Never removes his golden-visored MJOLNIR assault helmet" },
      { name: "Din Djarin (The Mandalorian)", origin: "Star Wars", wikiSlug: "The_Mandalorian_(character)", hint: "Bounty hunter bound by the Creed never to show his face", traitVerification: "Sworn by Mandalorian creed never to remove his beskar helmet" },
      { name: "Boba Fett", origin: "Star Wars", wikiSlug: "Boba_Fett", hint: "Mandalorian bounty hunter tracking Han Solo", traitVerification: "Wears a battered Mandalorian helmet with a T-visor" },
      { name: "Ghostface", origin: "Scream", wikiSlug: "Ghostface_(Scream)", hint: `Horror slasher asking: "What's your favorite scary movie?"`, traitVerification: "Wears the iconic white melting-scream rubber mask" },
      { name: "Zorro", origin: "Johnston McCulley", wikiSlug: "Zorro", hint: "Masked outlaw defending Spanish California", traitVerification: "Wears a black domino mask covering his eyes and nose" },
      { name: "Rorschach", origin: "Watchmen", wikiSlug: "Rorschach_(character)", hint: "Uncompromising vigilante with a shifting inkblot face", traitVerification: "Considers his shifting black-and-white inkblot cloth to be his real face" },
      { name: "V (V for Vendetta)", origin: "Alan Moore / DC", wikiSlug: "V_(character)", hint: "Anarchist revolutionary quoting Shakespeare", traitVerification: "Always wears a smiling Guy Fawkes porcelain mask" },
      { name: "The Phantom of the Opera", origin: "Gaston Leroux", wikiSlug: "The_Phantom_of_the_Opera_(character)", hint: "Musical genius haunting the Paris Opera catacombs", traitVerification: "Wears a white half-mask to hide his disfigured face" },
      { name: "Jason Voorhees", origin: "Friday the 13th", wikiSlug: "Jason_Voorhees", hint: "Undead Crystal Lake slasher wielding a machete", traitVerification: "Famous for his white hockey goalie mask" },
      { name: "Iron Man (Tony Stark)", origin: "Marvel", wikiSlug: "Iron_Man", hint: "Armored Avenger and genius billionaire philanthropist", traitVerification: "Conceals his identity inside a gold-titanium combat helmet" },
      { name: "Kylo Ren", origin: "Star Wars", wikiSlug: "Kylo_Ren", hint: "Supreme Leader of the First Order wielding a crossguard saber", traitVerification: "Wears a black-and-silver face-concealing battle helmet" },
      { name: "Bane", origin: "DC Comics", wikiSlug: "Bane_(DC_Comics)", hint: "Venom-powered brute who broke Batman's back", traitVerification: "Wears a combat mask delivering analgesic gas" },
      { name: "Shredder", origin: "Teenage Mutant Ninja Turtles", wikiSlug: "Shredder_(Teenage_Mutant_Ninja_Turtles)", hint: "Foot Clan leader covered in bladed armor", traitVerification: "Wears a spiked metal face-covering kabuto helmet" },
      { name: "Rey Mysterio", origin: "WWE / Pro Wrestling", wikiSlug: "Rey_Mysterio", hint: "High-flying lucha libre champion of the 619", traitVerification: "Follows traditional Mexican lucha libre mask-wearing tradition" }
    ]
  },
  {
    id: "cybernetic-robotic-limbs",
    commonalityIds: [1],
    keywords: ["cybernetic limbs", "robotic, or cybernetic limbs", "prosthetic limb"],
    trait: "Both characters have artificial, robotic, or cybernetic limbs.",
    name: "All characters have artificial, robotic, or cybernetic limbs",
    characters: [
      { name: "Darth Vader", origin: "Star Wars", wikiSlug: "Darth_Vader", hint: "Sith Lord who lost his limbs on Mustafar", traitVerification: "All four limbs are cybernetic mechanical prosthetics" },
      { name: "Luke Skywalker", origin: "Star Wars", wikiSlug: "Luke_Skywalker", hint: "Jedi Knight who lost a hand on Cloud City", traitVerification: "Right hand was severed by Vader and replaced with a cybernetic prosthetic" },
      { name: "Winter Soldier (Bucky Barnes)", origin: "Marvel", wikiSlug: "Bucky_Barnes", hint: "Super soldier brainwashed with a silver arm", traitVerification: "Left arm was destroyed and replaced with a vibranium cybernetic bionic arm" },
      { name: "Cyborg (Victor Stone)", origin: "DC Comics", wikiSlug: "Cyborg_(DC_Comics)", hint: "Justice League titan fused with Apokoliptian technology", traitVerification: "Over seventy percent of his body consists of advanced robotic prosthetics" },
      { name: "General Grievous", origin: "Star Wars", wikiSlug: "General_Grievous", hint: "Kaleesh cyborg commander wielding four lightsabers", traitVerification: "His arms split into four separate mechanical limbs" },
      { name: "Raiden", origin: "Metal Gear Solid", wikiSlug: "Raiden_(Metal_Gear)", hint: "White-haired operative turned high-frequency cyborg ninja", traitVerification: "Full-body prosthetic cyborg exoskeleton" },
      { name: "Edward Elric", origin: "Fullmetal Alchemist", wikiSlug: "Edward_Elric", hint: "State Alchemist searching for the Philosopher's Stone", traitVerification: "Wields steel automail prosthetic right arm and left leg" },
      { name: "Captain Hook", origin: "Peter Pan / J.M. Barrie", wikiSlug: "Captain_Hook", hint: "Pirate captain terrorized by the ticking crocodile", traitVerification: "Has an iron hook replacing the hand fed to the crocodile" },
      { name: "Cable (Nathan Summers)", origin: "Marvel", wikiSlug: "Cable_(character)", hint: "Time-traveling mutant son of Cyclops", traitVerification: "Left arm is composed of techno-organic cybernetic tissue" },
      { name: "Finn the Human", origin: "Adventure Time", wikiSlug: "Finn_the_Human", hint: "Hero of Ooo carrying magical swords", traitVerification: "Loses his right arm and gains a mechanical prosthetic arm" },
      { name: "Imperator Furiosa", origin: "Mad Max: Fury Road", wikiSlug: "Furiosa", hint: "War Rig commander escaping the Immortan Joe", traitVerification: "Wears a pneumatic hydraulic prosthetic mechanical left arm" },
      { name: "Barret Wallace", origin: "Final Fantasy VII", wikiSlug: "Barret_Wallace", hint: "Leader of Avalanche with an arm-mounted Gatling gun", traitVerification: "Right arm was amputated and replaced with a firearm prosthetic" },
      { name: "Jax Briggs", origin: "Mortal Kombat", wikiSlug: "Jax_(Mortal_Kombat)", hint: "Special Forces operative with ground-shattering punches", traitVerification: "Both biological arms were replaced with bionic cybernetic metal arms" },
      { name: "Inspector Gadget", origin: "Inspector Gadget", wikiSlug: "Inspector_Gadget_(character)", hint: "Bumbling detective with telescoping limbs", traitVerification: "Limbs and torso are packed with extendable mechanical cybernetics" }
    ]
  },
  {
    id: "sleuths-and-detectives",
    commonalityIds: [52],
    keywords: ["private investigators, detectives", "detectives or crime investigators"],
    trait: "Both characters work as cynical private investigators, detectives, or bounty hunters.",
    name: "All characters are detectives or crime investigators",
    characters: [
      { name: "Sherlock Holmes", origin: "Arthur Conan Doyle", wikiSlug: "Sherlock_Holmes", hint: "World's first consulting detective of 221B Baker Street", traitVerification: "The archetype of the forensic consulting detective" },
      { name: "Dr. John Watson", origin: "Arthur Conan Doyle", wikiSlug: "Dr._Watson", hint: "Former military doctor and chronicler of cases", traitVerification: "Co-investigator on all of Holmes's detective cases" },
      { name: "Hercule Poirot", origin: "Agatha Christie", wikiSlug: "Hercule_Poirot", hint: "Belgian detective relying on his little grey cells", traitVerification: "Celebrated Belgian private investigator" },
      { name: "Columbo", origin: "Columbo", wikiSlug: "Columbo_(character)", hint: 'LAPD homicide detective: "Just one more thing..."', traitVerification: "Lieutenant homicide detective in the Los Angeles Police Department" },
      { name: "Nancy Drew", origin: "Carolyn Keene", wikiSlug: "Nancy_Drew", hint: "Teenage amateur sleuth of River Heights", traitVerification: "Famous amateur teenage detective" },
      { name: "Benoit Blanc", origin: "Knives Out / Glass Onion", wikiSlug: "Benoit_Blanc", hint: "World-renowned Southern detective with a drawl", traitVerification: "Private consulting detective solving bizarre murders" },
      { name: "Velma Dinkley", origin: "Scooby-Doo", wikiSlug: "Velma_Dinkley", hint: "Brains of Mystery Inc. decoding monster hoaxes", traitVerification: "Core mystery investigator unmasking criminal schemes" },
      { name: "Batman (Bruce Wayne)", origin: "DC Comics", wikiSlug: "Batman", hint: "Known as the World's Greatest Detective in Gotham", traitVerification: "Formally titled the World's Greatest Detective" },
      { name: "Inspector Clouseau", origin: "The Pink Panther", wikiSlug: "Inspector_Clouseau", hint: "Accident-prone French police detective", traitVerification: "Chief inspector of the Surete solving jewelry crimes" },
      { name: "Miss Marple", origin: "Agatha Christie", wikiSlug: "Miss_Marple", hint: "Elderly spinster amateur sleuth of St. Mary Mead", traitVerification: "Amateur detective solving village murders" },
      { name: "Veronica Mars", origin: "Veronica Mars", wikiSlug: "Veronica_Mars_(character)", hint: "Neptune student private investigator", traitVerification: "Licensed California private investigator" },
      { name: "Ace Ventura", origin: "Ace Ventura", wikiSlug: "Ace_Ventura", hint: "Eccentric private investigator finding lost pets", traitVerification: "Private detective specializing in animal abductions" },
      { name: "Adrian Monk", origin: "Monk", wikiSlug: "Adrian_Monk", hint: "San Francisco homicide consultant with OCD", traitVerification: "Former SFPD detective turned private homicide consultant" },
      { name: "Scooby-Doo", origin: "Scooby-Doo", wikiSlug: "Scooby-Doo_(character)", hint: "Great Dane detective riding in the Mystery Machine", traitVerification: "Animal sleuth of Mystery Incorporated" }
    ]
  },
  {
    id: "magic-wizards-witches",
    commonalityIds: [172],
    keywords: ["governed by magic or supernatural rules", "extraordinary magical abilities"],
    trait: "Both characters originate from a world or setting governed by magic or supernatural rules.",
    name: "All characters come from a magical or supernatural world",
    characters: [
      { name: "Harry Potter", origin: "Harry Potter", wikiSlug: "Harry_Potter_(character)", hint: "Gryffindor wizard who defeated Lord Voldemort", traitVerification: "Trained wizard at Hogwarts School of Witchcraft and Wizardry" },
      { name: "Gandalf", origin: "The Lord of the Rings", wikiSlug: "Gandalf", hint: "Istari wizard who stood against the Balrog", traitVerification: "One of the five immortal Istari wizards sent to Middle-earth" },
      { name: "Hermione Granger", origin: "Harry Potter", wikiSlug: "Hermione_Granger", hint: "Brightest witch of her age at Hogwarts", traitVerification: "Master witch capable of advanced charms and transfiguration" },
      { name: "Doctor Strange", origin: "Marvel", wikiSlug: "Doctor_Strange", hint: "Master of the Mystic Arts and Sorcerer Supreme", traitVerification: "Former neurosurgeon who became Earth's Sorcerer Supreme" },
      { name: "Albus Dumbledore", origin: "Harry Potter", wikiSlug: "Albus_Dumbledore", hint: "Wielder of the Elder Wand and Hogwarts Headmaster", traitVerification: "Supreme Mugwump and greatest wizard of his era" },
      { name: "Scarlet Witch (Wanda Maximoff)", origin: "Marvel", wikiSlug: "Scarlet_Witch", hint: "Reality-warping sorceress wielding Chaos Magic", traitVerification: "Mythological being channeling innate chaos magic" },
      { name: "Lord Voldemort", origin: "Harry Potter", wikiSlug: "Lord_Voldemort", hint: "Dark wizard who commanded the Death Eaters", traitVerification: "Powerful dark wizard who split his soul into Horcruxes" },
      { name: "Severus Snape", origin: "Harry Potter", wikiSlug: "Severus_Snape", hint: "Potions Master and Half-Blood Prince", traitVerification: "Accomplished wizard, Occlumens, and Potions master" },
      { name: "Maleficent", origin: "Sleeping Beauty", wikiSlug: "Maleficent", hint: "Dark fairy who cursed Aurora to prick her finger", traitVerification: "Powerful sorceress summoning thorns and dragon transformations" },
      { name: "Merlin", origin: "Arthurian Legend", wikiSlug: "Merlin", hint: "Mythic wizard and adviser to King Arthur", traitVerification: "The legendary wizard and prophet of Camelot" },
      { name: "Zatanna", origin: "DC Comics", wikiSlug: "Zatanna", hint: "Stage magician who casts spells by speaking backward", traitVerification: "Homo magi sorceress channeling verbal backward spells" },
      { name: "John Constantine", origin: "DC / Vertigo", wikiSlug: "John_Constantine", hint: "Cynical British occult detective and warlock", traitVerification: "Practitioner of black magic, exorcisms, and demonology" }
    ]
  },
  {
    id: "fathers",
    commonalityIds: [12],
    keywords: ["are fathers"],
    trait: "Both characters are fathers.",
    name: "All characters are fathers",
    characters: [
      { name: "Darth Vader", origin: "Star Wars", wikiSlug: "Darth_Vader", hint: 'Galactic enforcer: "No, I am your father"', traitVerification: "Biological father of Luke Skywalker and Princess Leia Organa" },
      { name: "Mufasa", origin: "The Lion King", wikiSlug: "Mufasa", hint: "Wise lion king of Pride Rock", traitVerification: "Devoted father of Simba" },
      { name: "Homer Simpson", origin: "The Simpsons", wikiSlug: "Homer_Simpson", hint: "Springfield nuclear safety inspector", traitVerification: "Father to Bart, Lisa, and Maggie Simpson" },
      { name: "Bob Parr (Mr. Incredible)", origin: "The Incredibles", wikiSlug: "Mr._Incredible", hint: "Super-strength hero heading a family of supers", traitVerification: "Father to Violet, Dash, and Jack-Jack Parr" },
      { name: "Ned Stark", origin: "Game of Thrones", wikiSlug: "Ned_Stark", hint: 'Lord of Winterfell: "Winter is Coming"', traitVerification: "Father to Robb, Sansa, Arya, Bran, and Rickon Stark" },
      { name: "Peter Griffin", origin: "Family Guy", wikiSlug: "Peter_Griffin", hint: "Quahog patriarch married to Lois", traitVerification: "Father to Meg, Chris, and Stewie Griffin" },
      { name: "Jim Hopper", origin: "Stranger Things", wikiSlug: "Jim_Hopper_(Stranger_Things)", hint: "Hawkins police chief who adopted Eleven", traitVerification: "Father to late daughter Sara and adoptive father to Eleven" },
      { name: "Marlin", origin: "Finding Nemo", wikiSlug: "Finding_Nemo", hint: "Clownfish who crossed the ocean to rescue his son", traitVerification: "Father who journeys to Sydney harbor to save his son Nemo" },
      { name: "Geppetto", origin: "Pinocchio", wikiSlug: "Mister_Geppetto", hint: "Italian woodcarver who wished on a star", traitVerification: "Loving father and creator of the puppet Pinocchio" },
      { name: "Joel Miller", origin: "The Last of Us", wikiSlug: "Joel_(The_Last_of_Us)", hint: "Survivor who carried Ellie across a fungal wasteland", traitVerification: "Father to late daughter Sarah and surrogate father to Ellie" },
      { name: "Arthur Weasley", origin: "Harry Potter", wikiSlug: "Arthur_Weasley", hint: "Muggle-obsessed Ministry of Magic official", traitVerification: "Father to Bill, Charlie, Percy, Fred, George, Ron, and Ginny" },
      { name: "Goofy", origin: "Disney", wikiSlug: "Goofy", hint: "Lovable anthropomorphic dog starring in A Goofy Movie", traitVerification: "Devoted single father to his son Max Goof" }
    ]
  },
  {
    id: "time-travelers",
    commonalityIds: [29],
    keywords: ["travel through time", "manipulate the flow of time"],
    trait: "Both characters possess the ability to travel through time or manipulate the flow of time.",
    name: "All characters can travel through time or manipulate time",
    characters: [
      { name: "Doc Brown", origin: "Back to the Future", wikiSlug: "Doc_Brown", hint: "Scientist who built a time machine into a DeLorean", traitVerification: "Invented temporal displacement via the flux capacitor" },
      { name: "Marty McFly", origin: "Back to the Future", wikiSlug: "Marty_McFly", hint: "High school rock guitarist who traveled to 1955", traitVerification: "Travels repeatedly through 1955, 2015, and 1885" },
      { name: "The Doctor", origin: "Doctor Who", wikiSlug: "The_Doctor_(Doctor_Who)", hint: "Gallifreyan Time Lord piloting the blue TARDIS box", traitVerification: "Time Lord with natural ability to traverse the fourth dimension" },
      { name: "The Terminator (T-800)", origin: "The Terminator", wikiSlug: "The_Terminator_(character)", hint: "Cybernetic assassin sent back from 2029 to 1984", traitVerification: "Sent through a temporal displacement sphere from the future" },
      { name: "Hermione Granger", origin: "Harry Potter", wikiSlug: "Hermione_Granger", hint: "Used a golden hourglass pendant to take double classes", traitVerification: "Wielded the Time-Turner to travel back multiple hours" },
      { name: "Trunks", origin: "Dragon Ball", wikiSlug: "Trunks_(Dragon_Ball)", hint: "Sword-wielding Saiyan from an apocalyptic future", traitVerification: "Piloted Bulma's time machine to warn the Z-fighters" },
      { name: "Cable", origin: "Marvel", wikiSlug: "Cable_(character)", hint: "Mutant soldier traveling back to prevent world collapse", traitVerification: "Born in modern era, sent to future, travels back in time" },
      { name: "The Flash (Barry Allen)", origin: "DC Comics", wikiSlug: "Flash_(Barry_Allen)", hint: "Speedster who runs faster than the speed of light", traitVerification: "Can run so fast he breaks the time barrier into past or future" },
      { name: "Hiro Nakamura", origin: "Heroes", wikiSlug: "Hiro_Nakamura", hint: "Tokyo office worker who can bend space-time", traitVerification: "Possesses chronokinesis allowing him to pause and leap through time" },
      { name: "Bill S. Preston", origin: "Bill & Ted's Excellent Adventure", wikiSlug: "Bill_%26_Ted", hint: "Wyld Stallyns rocker traveling in a phone booth", traitVerification: "Travels across world history in Rufus's time-traveling telephone booth" }
    ]
  },
  {
    id: "food-culinary",
    commonalityIds: [77],
    keywords: ["professional chefs", "bakers, or culinary"],
    trait: "Both characters are professional chefs, bakers, or culinary perfectionists.",
    name: "All characters are professional chefs, bakers, or culinary perfectionists",
    characters: [
      { name: "Gordon Ramsay", origin: "Celebrity Chef / TV", wikiSlug: "Gordon_Ramsay", hint: "Fiery Michelin-starred restaurateur and Hell's Kitchen host", traitVerification: "World-renowned professional multi-Michelin-starred chef" },
      { name: "Julia Child", origin: "Culinary Icon", wikiSlug: "Julia_Child", hint: "Pioneering chef who popularized French cuisine on television", traitVerification: "Iconic professional television chef and cookbook author" },
      { name: "Remy (Ratatouille)", origin: "Ratatouille / Pixar", wikiSlug: "Remy_(Ratatouille)", hint: "Passionate rat who cooks secretly at Gusteau's restaurant", traitVerification: "Culinary genius who prepares world-class Parisian haute cuisine" },
      { name: "SpongeBob SquarePants", origin: "Nickelodeon", wikiSlug: "SpongeBob_SquarePants_(character)", hint: "Enthusiastic fry cook at the Krusty Krab", traitVerification: "Head fry cook making signature Krabby Patties" },
      { name: "Sanji", origin: "One Piece", wikiSlug: "Sanji_(One_Piece)", hint: "Black Leg martial artist and Straw Hat chef", traitVerification: "Professional head cook of the Straw Hat pirate crew" },
      { name: "Monica Geller", origin: "Friends", wikiSlug: "Monica_Geller", hint: "Perfectionist head chef living in Manhattan", traitVerification: "Professional executive restaurant head chef" },
      { name: "Bob Belcher", origin: "Bob's Burgers", wikiSlug: "Bob_Belcher", hint: "Mustachioed burger-of-the-day restaurateur", traitVerification: "Passionate chef and owner of Bob's Burgers restaurant" },
      { name: "Princess Tiana", origin: "The Princess and the Frog", wikiSlug: "Tiana_(Disney)", hint: "Talented New Orleans cook who dreams of opening Tiana's Palace", traitVerification: "Master chef famous for her gumbo and beignets" },
      { name: "Swedish Chef", origin: "The Muppets", wikiSlug: "Swedish_Chef", hint: 'Muppet kitchen artist singing "Bork Bork Bork!"', traitVerification: "Professional television kitchen chef of The Muppet Show" },
      { name: "Guy Fieri", origin: "Food Network", wikiSlug: "Guy_Fieri", hint: "Host of Diners, Drive-Ins and Dives", traitVerification: "Restaurateur and television culinary personality" },
      { name: "Carmy Berzatto", origin: "The Bear", wikiSlug: "The_Bear_(TV_series)", hint: "Fine-dining prodigy running a chaotic Chicago sandwich shop", traitVerification: "Award-winning fine-dining chef striving for Michelin stars" },
      { name: "Paul Hollywood", origin: "The Great British Bake Off", wikiSlug: "Paul_Hollywood", hint: "Master baker famous for his coveted handshakes", traitVerification: "Professional master artisan baker and baking judge" }
    ]
  },
  {
    id: "green-design",
    commonalityIds: [58],
    keywords: ["predominantly green"],
    trait: "Both characters are predominantly green in character design or wardrobe.",
    name: "All characters are predominantly green",
    characters: [
      { name: "Hulk (Bruce Banner)", origin: "Marvel", wikiSlug: "Hulk", hint: "Colossal emerald powerhouse fueled by rage", traitVerification: "Transforms into a massive green-skinned giant" },
      { name: "Yoda", origin: "Star Wars", wikiSlug: "Yoda", hint: "Wise, ancient Jedi Grand Master from Dagobah", traitVerification: "Alien species with wrinkly green skin and ears" },
      { name: "Shrek", origin: "DreamWorks", wikiSlug: "Shrek_(character)", hint: "Lovable ogre living in a muddy swamp", traitVerification: "Large green-skinned ogre" },
      { name: "Kermit the Frog", origin: "The Muppets", wikiSlug: "Kermit_the_Frog", hint: `Muppet leader: "It's not easy bein' green"`, traitVerification: "Green felt frog Muppet" },
      { name: "The Grinch", origin: "Dr. Seuss", wikiSlug: "The_Grinch", hint: "Mean green hermit who stole Christmas from Whoville", traitVerification: "Furry green-skinned creature who lives on Mt. Crumpit" },
      { name: "Luigi", origin: "Nintendo / Super Mario", wikiSlug: "Luigi", hint: "Mario's taller brother who wears a green cap and shirt", traitVerification: "Always wears green cap and green shirt in Nintendo canon" },
      { name: "Piccolo", origin: "Dragon Ball", wikiSlug: "Piccolo_(Dragon_Ball)", hint: "Namekian warrior and mentor to Gohan", traitVerification: "Namekian alien with bright green skin" },
      { name: "Mike Wazowski", origin: "Monsters, Inc.", wikiSlug: "Mike_Wazowski", hint: "One-eyed lime-green comedian monster", traitVerification: "Round green monster with a single eye" },
      { name: "Gamora", origin: "Marvel", wikiSlug: "Gamora", hint: "Deadliest woman in the galaxy and daughter of Thanos", traitVerification: "Zehoberei alien with green skin" },
      { name: "Peter Pan", origin: "J.M. Barrie / Disney", wikiSlug: "Peter_Pan_(Disney_character)", hint: "Boy who never grew up in Neverland", traitVerification: "Wears an iconic green tunic, tights, and cap" },
      { name: "Poison Ivy", origin: "DC Comics", wikiSlug: "Poison_Ivy_(character)", hint: "Botanical eco-terrorist who controls plant life", traitVerification: "Green leafy outfit and often green-tinted skin" }
    ]
  },
  {
    id: "blue-design",
    commonalityIds: [59],
    keywords: ["predominantly blue"],
    trait: "Both characters are predominantly blue in character design or wardrobe.",
    name: "All characters are predominantly blue",
    characters: [
      { name: "Sonic the Hedgehog", origin: "Sega", wikiSlug: "Sonic_the_Hedgehog_(character)", hint: "Blue Blur who runs at supersonic speed", traitVerification: "Anthropomorphic hedgehog with bright blue fur and quills" },
      { name: "Mega Man", origin: "Capcom", wikiSlug: "Mega_Man_(character)", hint: "Blue Bomber android wielding an arm cannon", traitVerification: "Wears blue robotic cybernetic armor" },
      { name: "Genie", origin: "Aladdin / Disney", wikiSlug: "Genie_(Disney)", hint: "Cosmic spirit of the lamp granting three wishes", traitVerification: "Immense blue-skinned magical jinn voiced by Robin Williams" },
      { name: "Dory", origin: "Finding Nemo / Pixar", wikiSlug: "Finding_Nemo", hint: 'Forgetful blue tang fish: "Just keep swimming"', traitVerification: "Royal blue tang fish with yellow fins" },
      { name: "Sadness", origin: "Inside Out / Pixar", wikiSlug: "Inside_Out_(2015_film)", hint: "Blue emotion in Riley's mind wearing a white knit sweater", traitVerification: "Blue-skinned teardrop emotion with blue hair" },
      { name: "Stitch (Experiment 626)", origin: "Lilo & Stitch", wikiSlug: "Stitch_(Lilo_%26_Stitch)", hint: "Mischievous blue genetic alien experiment in Hawaii", traitVerification: "Fluffy alien with dark blue and light blue fur" },
      { name: "Papa Smurf", origin: "The Smurfs", wikiSlug: "The_Smurfs", hint: "Leader of the tiny forest mushroom village", traitVerification: "Blue-skinned creature wearing a red Phrygian cap" },
      { name: "Megamind", origin: "DreamWorks", wikiSlug: "Megamind", hint: "Blue alien supervillain with a bulbous cranium", traitVerification: "Extraterrestrial with bright blue skin and oversized head" },
      { name: "Sulley", origin: "Monsters, Inc.", wikiSlug: "Sulley_(Monsters,_Inc.)", hint: "Top scarer at Monsters, Inc. with purple spots", traitVerification: "Giant monster covered in light blue/teal fur" },
      { name: "Mystique", origin: "Marvel / X-Men", wikiSlug: "Mystique_(comics)", hint: "Shapeshifting mutant with red hair and yellow eyes", traitVerification: "Natural true form has rich blue skin and scales" }
    ]
  },
  {
    id: "legendary-weapons",
    commonalityIds: [24],
    keywords: ["legendary, named weapon", "legendary named weapon"],
    trait: "Both characters wield a legendary, named weapon (e.g., a specific sword, hammer, or staff).",
    name: "All characters wield a legendary named weapon",
    characters: [
      { name: "Thor", origin: "Marvel / Norse Mythology", wikiSlug: "Thor_(Marvel_Comics)", hint: "God of Thunder carrying the enchanted mallet Mjolnir", traitVerification: "Wields the mystical uru-forged hammer Mjolnir" },
      { name: "King Arthur", origin: "Arthurian Legend", wikiSlug: "King_Arthur", hint: "Legendary High King who drew the sword Excalibur", traitVerification: "Wields the legendary sword Excalibur gifted by the Lady of the Lake" },
      { name: "Luke Skywalker", origin: "Star Wars", wikiSlug: "Luke_Skywalker", hint: "Jedi Knight who forged his green lightsaber", traitVerification: "Wields his father Anakin's blue lightsaber and later his green lightsaber" },
      { name: "Frodo Baggins", origin: "The Lord of the Rings", wikiSlug: "Frodo_Baggins", hint: "Hobbit bearer carrying the elven dagger Sting", traitVerification: "Carries Sting, an elven blade that glows blue in the presence of orcs" },
      { name: "Aragorn", origin: "The Lord of the Rings", wikiSlug: "Aragorn", hint: "Heir of Elendil wielding the reforged blade And\xFAril", traitVerification: "Wields And\xFAril, the Flame of the West forged from Narsil" },
      { name: "Link", origin: "The Legend of Zelda", wikiSlug: "Link_(The_Legend_of_Zelda)", hint: "Chosen hero who draws the Master Sword", traitVerification: "Wields the legendary Master Sword, the Blade of Evil's Bane" },
      { name: "Wonder Woman (Diana Prince)", origin: "DC Comics", wikiSlug: "Wonder_Woman", hint: "Amazonian champion wielding the golden Lasso of Truth", traitVerification: "Wields the divine golden Lasso of Truth and God Killer blade" },
      { name: "Cloud Strife", origin: "Final Fantasy VII", wikiSlug: "Cloud_Strife", hint: "Ex-SOLDIER carrying the massive Buster Sword", traitVerification: "Iconically wields the legendary six-foot Buster Sword" },
      { name: "Percy Jackson", origin: "Rick Riordan", wikiSlug: "Percy_Jackson", hint: "Demigod son of Poseidon carrying the pen-sword Anaklusmos", traitVerification: "Wields Anaklusmos (Riptide), a celestial bronze sword disguised as a pen" },
      { name: "Geralt of Rivia", origin: "The Witcher", wikiSlug: "Geralt_of_Rivia", hint: "White Wolf wielding Aerondight and silver witcher swords", traitVerification: "Wields the legendary silver sword Aerondight gifted by the Lady of the Lake" },
      { name: "Inuyasha", origin: "Rumiko Takahashi", wikiSlug: "Inuyasha_(character)", hint: "Half-demon dog warrior wielding the Tessaiga blade", traitVerification: "Wields Tessaiga, the fang sword carved from his father's canine tooth" },
      { name: "Bilbo Baggins", origin: "The Hobbit", wikiSlug: "Bilbo_Baggins", hint: "Hobbit who discovered the glowing elven blade Sting", traitVerification: "Discovered and named the elven dagger Sting during the quest for Erebor" }
    ]
  },
  {
    id: "scars-eyepatches",
    commonalityIds: [2],
    keywords: ["iconic scar", "eyepatch, or facial marking"],
    trait: "Both characters are known for an iconic scar, eyepatch, or facial marking.",
    name: "All characters have an iconic scar, eyepatch, or facial marking",
    characters: [
      { name: "Harry Potter", origin: "Harry Potter", wikiSlug: "Harry_Potter_(character)", hint: "The Boy Who Lived marked by a lightning bolt", traitVerification: "Famous for his lightning bolt scar carved by Voldemort's curse" },
      { name: "Nick Fury", origin: "Marvel", wikiSlug: "Nick_Fury", hint: "S.H.I.E.L.D. Director who wears a black eye patch", traitVerification: "Famous for his black leather eyepatch covering his blinded left eye" },
      { name: "Scar", origin: "The Lion King", wikiSlug: "Scar_(The_Lion_King)", hint: "Treacherous lion named for the slash across his eye", traitVerification: "Permanently scarred across his left eye, giving him his namesake" },
      { name: "Prince Zuko", origin: "Avatar: The Last Airbender", wikiSlug: "Zuko", hint: "Fire Nation prince with a burn mark over his left eye", traitVerification: "Bears a prominent red burn scar over his left eye from his father" },
      { name: "Kakashi Hatake", origin: "Naruto", wikiSlug: "Kakashi_Hatake", hint: "Copy Ninja with a vertical scar over his Sharingan eye", traitVerification: "Vertical scar over his left eye where Obito's Sharingan was implanted" },
      { name: "Geralt of Rivia", origin: "The Witcher", wikiSlug: "Geralt_of_Rivia", hint: "White Wolf with a deep dueling scar down his left cheek", traitVerification: "Has a prominent vertical scar across his left eye from a cockatrice" },
      { name: "Tony Montana", origin: "Scarface", wikiSlug: "Tony_Montana", hint: "Cuban refugee kingpin known as Scarface", traitVerification: "Prominent blade scar cutting down his right eyebrow and cheek" },
      { name: "Tyrion Lannister", origin: "Game of Thrones", wikiSlug: "Tyrion_Lannister", hint: "Hand of the King wounded at the Blackwater", traitVerification: "Slit across the face by Ser Mandon Moore leaving a jagged scar" },
      { name: "Big Boss (Naked Snake)", origin: "Metal Gear", wikiSlug: "Big_Boss_(Metal_Gear)", hint: "Legendary soldier wearing an eyepatch over his right eye", traitVerification: "Lost his right eye during torture by Volgin, wearing an eyepatch ever since" },
      { name: "Inigo Montoya", origin: "The Princess Bride", wikiSlug: "Inigo_Montoya", hint: "Swordsman seeking vengeance for his father", traitVerification: "Count Rugen slashed two distinct scars across both of his cheeks" },
      { name: "Monkey D. Luffy", origin: "One Piece", wikiSlug: "Monkey_D._Luffy", hint: "Straw Hat captain with a stitched scar under his eye", traitVerification: "Stabbed himself under his left eye as a child, leaving a stitched scar" }
    ]
  },
  {
    id: "superhuman-durability",
    commonalityIds: [3],
    keywords: ["superhuman durability", "regenerative healing"],
    trait: "Both characters possess superhuman durability or regenerative healing.",
    name: "All characters possess superhuman durability or regenerative healing",
    characters: [
      { name: "Wolverine (Logan)", origin: "Marvel", wikiSlug: "Wolverine_(character)", hint: "Mutant with adamantium skeleton and mutant healing factor", traitVerification: "Accelerated healing factor regenerates organs and bones instantly" },
      { name: "Deadpool (Wade Wilson)", origin: "Marvel", wikiSlug: "Deadpool", hint: "Merc with a mouth whose cancer-infused healing heals anything", traitVerification: "Extravagant regenerative healing factor re-attaches severed limbs" },
      { name: "Superman (Clark Kent)", origin: "DC Comics", wikiSlug: "Superman", hint: "Man of Steel whose Kryptonian cells repel bullets and lasers", traitVerification: "Virtually indestructible under yellow sunlight, repelling artillery" },
      { name: "Hulk (Bruce Banner)", origin: "Marvel", wikiSlug: "Hulk", hint: "Gamma giant whose skin resists nuclear blasts", traitVerification: "Skin resists heavy artillery and possesses extreme cellular regeneration" },
      { name: "The Terminator (T-800)", origin: "The Terminator", wikiSlug: "The_Terminator_(character)", hint: "Infiltration cybernetic unit with hyperalloy combat chassis", traitVerification: "Armored hyperalloy endoskeleton withstands heavy explosives and gunfire" },
      { name: "Luke Cage", origin: "Marvel", wikiSlug: "Luke_Cage", hint: "Power Man with titanium-dense skin that breaks needles", traitVerification: "Cellular experiment gave him impenetrable skin and dense muscle tissue" },
      { name: "Majin Buu", origin: "Dragon Ball", wikiSlug: "Majin_Buu", hint: "Pink magical menace whose body reassembles from smoke", traitVerification: "Body is completely pliable and can regenerate fully from microscopic smoke" },
      { name: "Godzilla", origin: "Toho", wikiSlug: "Godzilla", hint: "King of the Monsters with regenerative G-cells", traitVerification: "Armored reptilian scales and G-cells that rapidly heal military strikes" }
    ]
  },
  {
    id: "animal-companions",
    commonalityIds: [14],
    keywords: ["accompanied by a loyal pet", "loyal pet or animal familiar"],
    trait: "Both characters are accompanied by a loyal pet or animal familiar.",
    name: "All characters are accompanied by a loyal pet or animal familiar",
    characters: [
      { name: "Shaggy Rogers", origin: "Scooby-Doo", wikiSlug: "Shaggy_Rogers", hint: "Cowardly mystery solver who shares snacks with Scooby-Doo", traitVerification: "Always accompanied by his best friend and pet Great Dane Scooby-Doo" },
      { name: "Ash Ketchum", origin: "Pokemon", wikiSlug: "Ash_Ketchum", hint: "Pokemon trainer whose partner Pikachu rides on his shoulder", traitVerification: "Inseparable from his partner Pokemon Pikachu who travels outside a Pokeball" },
      { name: "Jon Snow", origin: "Game of Thrones", wikiSlug: "Jon_Snow_(character)", hint: "Lord Commander of the Night's Watch with Ghost the direwolf", traitVerification: "Bonded with Ghost, his loyal white albino direwolf companion" },
      { name: "Dorothy Gale", origin: "The Wizard of Oz", wikiSlug: "Dorothy_Gale", hint: "Kansas girl carried by a cyclone alongside Toto in a basket", traitVerification: "Never parts from Toto, her loyal black Cairn Terrier dog" },
      { name: "Tintin", origin: "Herge", wikiSlug: "Tintin_(character)", hint: "Intrepid boy reporter whose white terrier Snowy saves his life", traitVerification: "Accompanied on all investigative voyages by Snowy, his white wire fox terrier" },
      { name: "Wallace", origin: "Wallace & Gromit", wikiSlug: "Wallace_and_Gromit", hint: "Cheese-loving inventor living with his clever beagle Gromit", traitVerification: "Shares his home and inventions with Gromit, his brilliant silent dog" },
      { name: "Hiccup Horrendous Haddock III", origin: "How to Train Your Dragon", wikiSlug: "Hiccup_Horrendous_Haddock_III", hint: "Viking chief who flies into battle with Toothless the dragon", traitVerification: "Bonded with Toothless, the rare and loyal Night Fury dragon" },
      { name: "Aladdin", origin: "Disney / Arabian Nights", wikiSlug: "Aladdin_(Disney_character)", hint: "Street rat accompanied by the fez-wearing monkey Abu", traitVerification: "Accompanied everywhere by Abu, his clever pet capuchin monkey" },
      { name: "Charlie Brown", origin: "Peanuts", wikiSlug: "Charlie_Brown", hint: "Lovable loser boy whose pet beagle sleeps on a red doghouse", traitVerification: "Owner and companion of Snoopy the anthropomorphic beagle" },
      { name: "Rubeus Hagrid", origin: "Harry Potter", wikiSlug: "Rubeus_Hagrid", hint: "Hogwarts gamekeeper accompanied by Fang the boarhound", traitVerification: "Keeps Fang the boarhound as his loyal pet in his grounds cabin" }
    ]
  },
  {
    id: "breaking-fourth-wall",
    commonalityIds: [48],
    keywords: ["break the fourth wall", "acknowledge the audience"],
    trait: "Both characters regularly break the fourth wall and acknowledge the audience.",
    name: "All characters regularly break the fourth wall and acknowledge the audience",
    characters: [
      { name: "Deadpool (Wade Wilson)", origin: "Marvel", wikiSlug: "Deadpool", hint: "Merc with a mouth who jokes about the comic writers and studio budget", traitVerification: "Routinely talks directly to readers and film viewers about comic/movie tropes" },
      { name: "Ferris Bueller", origin: "Ferris Bueller's Day Off", wikiSlug: "Ferris_Bueller", hint: "High school senior who stops to monologue directly to camera", traitVerification: "Frequently turns to address the cinema audience with life philosophies" },
      { name: "Fleabag", origin: "Fleabag / BBC", wikiSlug: "Fleabag", hint: "London woman who breaks eye contact to whisper to the camera", traitVerification: "Constantly turns to camera with witty, confessional side commentary" },
      { name: "She-Hulk (Jennifer Walters)", origin: "Marvel", wikiSlug: "She-Hulk", hint: "Superhuman lawyer who steps out of comic panels to argue", traitVerification: "Steps out of narrative frames and addresses the audience and writers" },
      { name: "Zack Morris", origin: "Saved by the Bell", wikiSlug: "Zack_Morris", hint: 'Bayside High student who calls "Time out!" to pause life', traitVerification: "Freezes all action around him to speak directly to the TV audience" },
      { name: "The Mask (Stanley Ipkiss)", origin: "Dark Horse / Film", wikiSlug: "The_Mask_(film)", hint: 'Green-faced trickster asking: "Somebody stop me!"', traitVerification: "Delivers wild cartoon asides and glances straight into the camera lens" },
      { name: "Malcolm", origin: "Malcolm in the Middle", wikiSlug: "Malcolm_in_the_Middle", hint: "Genius middle child who explains his chaotic family to camera", traitVerification: "Spends each episode confessing his frustrations directly into the lens" },
      { name: "Emperor Kuzco", origin: "The Emperor's New Groove", wikiSlug: "Kuzco", hint: "Incan emperor who pauses his own film to doodle on the frame", traitVerification: "Narrates the movie and interrupts scenes to tell the audience to focus on him" },
      { name: "Bugs Bunny", origin: "Looney Tunes", wikiSlug: "Bugs_Bunny", hint: "Munching a carrot and leaning out of the screen to chat", traitVerification: `Frequently breaks the fourth wall to ask the audience "What's up, doc?"` }
    ]
  },
  {
    id: "exiled-royalty",
    commonalityIds: [18],
    keywords: ["royalty who were exiled", "renounced their throne"],
    trait: "Both characters are royalty who were exiled or willingly renounced their throne.",
    name: "All characters are royalty who were exiled or renounced their throne",
    characters: [
      { name: "Aragorn", origin: "The Lord of the Rings", wikiSlug: "Aragorn", hint: "Heir of Isildur who lived in hiding as the ranger Strider", traitVerification: "Rightful King of Gondor living in humble exile as a ranger of the North" },
      { name: "Simba", origin: "The Lion King", wikiSlug: "Simba", hint: "Lion cub prince exiled into the jungle following his father's death", traitVerification: "Fled Pride Rock into foreign exile after Scar framed him for Mufasa's death" },
      { name: "Prince Zuko", origin: "Avatar: The Last Airbender", wikiSlug: "Zuko", hint: "Crown Prince of the Fire Nation banished to hunt the Avatar", traitVerification: "Banished from his homeland by Fire Lord Ozai in permanent royal exile" },
      { name: "Thor", origin: "Marvel", wikiSlug: "Thor_(Marvel_Comics)", hint: "Crown Prince of Asgard stripped of his royal hammer and cast to Earth", traitVerification: "Exiled from Asgard to Midgard as a mortal without powers by Odin" },
      { name: "Daenerys Targaryen", origin: "Game of Thrones", wikiSlug: "Daenerys_Targaryen", hint: "Exiled Targaryen princess surviving across Essos with dragons", traitVerification: "Born during Robert's Rebellion and lived entire youth in foreign exile" },
      { name: "Princess Leia Organa", origin: "Star Wars", wikiSlug: "Princess_Leia", hint: "Princess of Alderaan whose royal home was incinerated by Death Star", traitVerification: "Lost her entire royal world of Alderaan, leading the Rebellion in exile" },
      { name: "King Arthur", origin: "Arthurian Legend", wikiSlug: "King_Arthur", hint: "Hidden prince raised in obscurity by Sir Ector before drawing the blade", traitVerification: "Hidden away at birth by Merlin to live in obscurity before claiming crown" },
      { name: "Aquaman (Arthur Curry)", origin: "DC Comics", wikiSlug: "Aquaman", hint: "Atlantean royal heir who grew up on the surface as an outcast", traitVerification: "True heir to the throne of Atlantis who lived exiled on the human surface" },
      { name: "Emperor Kuzco", origin: "The Emperor's New Groove", wikiSlug: "Kuzco", hint: "Arrogant young emperor evicted from his palace into the jungle as a llama", traitVerification: "Usurped by Yzma and cast out of his imperial palace into peasant village" }
    ]
  },
  {
    id: "frozen-stasis",
    commonalityIds: [38],
    keywords: ["sealed away, frozen", "trapped in stasis for centuries"],
    trait: "Both characters were sealed away, frozen, or trapped in stasis for centuries before awakening.",
    name: "All characters were frozen or trapped in stasis for centuries",
    characters: [
      { name: "Captain America (Steve Rogers)", origin: "Marvel", wikiSlug: "Captain_America", hint: "Super-soldier frozen in Arctic ice from 1945 until modern day", traitVerification: "Preserved in cryogenic suspended animation inside an iceberg for 66 years" },
      { name: "Aang", origin: "Avatar: The Last Airbender", wikiSlug: "Aang", hint: "Last Airbender frozen inside a glowing sphere of ice for a century", traitVerification: "Trapped in an iceberg in the South Pole for 100 years in the Avatar State" },
      { name: "Philip J. Fry", origin: "Futurama", wikiSlug: "Philip_J._Fry", hint: "Pizza delivery boy who fell into a cryo tube on New Year's Eve 1999", traitVerification: "Accidentally cryogenically frozen for exactly 1,000 years until December 2999" },
      { name: "Austin Powers", origin: "Austin Powers", wikiSlug: "Austin_Powers", hint: "1960s secret agent cryogenically frozen until the late 1990s", traitVerification: "Frozen in cryogenic suspension in 1967 and defrosted thirty years later in 1997" },
      { name: "Master Chief", origin: "Halo", wikiSlug: "Master_Chief_(Halo)", hint: "Spartan-117 who enters cryo-sleep between galaxy-spanning battles", traitVerification: "Entered cryogenic hibernation in the aft section of the Forward Unto Dawn" },
      { name: "Demona", origin: "Gargoyles", wikiSlug: "Gargoyles_(TV_series)", hint: "Gargoyle clan leader locked in stone sleep for a thousand years", traitVerification: "Her clan was placed in stone slumber by a spell for a thousand years until Manhattan" },
      { name: "Rip Van Winkle", origin: "Washington Irving", wikiSlug: "Rip_Van_Winkle", hint: "Dutch-American villager who slept twenty years in the Catskills", traitVerification: "Drank mysterious liquor in the mountains and fell into a twenty-year slumber" },
      { name: "Link", origin: "The Legend of Zelda: Breath of the Wild", wikiSlug: "Link_(The_Legend_of_Zelda)", hint: "Hero who slumbered inside the Shrine of Resurrection for 100 years", traitVerification: "Sealed away inside the Shrine of Resurrection for 100 years following Calamity Ganon" }
    ]
  },
  {
    id: "legendary-mentors",
    commonalityIds: [16],
    keywords: ["mentor an impulsive or rebellious", "guiding an impulsive prot\xE9g\xE9"],
    trait: "Both characters mentor an impulsive or rebellious younger prot\xE9g\xE9.",
    name: "All characters mentor an impulsive or rebellious younger prot\xE9g\xE9",
    characters: [
      { name: "Yoda", origin: "Star Wars", wikiSlug: "Yoda", hint: "Jedi Grand Master training the impatient Luke Skywalker on Dagobah", traitVerification: "Trained the reckless, impatient young Luke Skywalker in the ways of the Force" },
      { name: "Obi-Wan Kenobi", origin: "Star Wars", wikiSlug: "Obi-Wan_Kenobi", hint: "Jedi Master who mentored the headstrong Anakin and young Luke", traitVerification: "Mentored the headstrong Anakin Skywalker and guided Luke in his early trials" },
      { name: "Mr. Miyagi", origin: "The Karate Kid", wikiSlug: "Mr._Miyagi", hint: "Okinawan karate master teaching Daniel LaRusso via chores", traitVerification: "Mentored the hot-tempered teenager Daniel LaRusso in karate and life balance" },
      { name: "Gandalf", origin: "The Lord of the Rings", wikiSlug: "Gandalf", hint: "Grey Wizard guiding the young and overwhelmed Frodo Baggins", traitVerification: "Guides and counsels the inexperienced young hobbit Frodo Baggins" },
      { name: "Albus Dumbledore", origin: "Harry Potter", wikiSlug: "Albus_Dumbledore", hint: "Hogwarts Headmaster guiding Harry through dangerous wizarding trials", traitVerification: "Carefully mentored and guided the impulsive young Harry Potter" },
      { name: "Haymitch Abernathy", origin: "The Hunger Games", wikiSlug: "Haymitch_Abernathy", hint: "Cynical victor mentoring the defiant Katniss Everdeen", traitVerification: "Mentored the rebellious Katniss Everdeen to navigate the Capitol arena" },
      { name: "Philoctetes", origin: "Disney / Greek Myth", wikiSlug: "Hercules_(1997_film)", hint: "Gruff satyr trainer of clumsy young heroes including Hercules", traitVerification: "Trained the clumsy, impatient young Hercules to become a true hero" },
      { name: "Professor X (Charles Xavier)", origin: "Marvel / X-Men", wikiSlug: "Professor_X", hint: "Telepathic founder tutoring impulsive young mutants at his school", traitVerification: "Founded Xavier's School to teach and mentor unruly young mutant youths" },
      { name: "Kakashi Hatake", origin: "Naruto", wikiSlug: "Kakashi_Hatake", hint: "Jonin sensei managing the defiant Naruto and vengeful Sasuke", traitVerification: "Leader and teacher of Team 7, guiding the loud, rebellious Naruto Uzumaki" }
    ]
  },
  {
    id: "iconic-capes-cloaks",
    commonalityIds: [7],
    keywords: ["iconic longcoat, cape, or cloak"],
    trait: "Both characters wear an iconic longcoat, cape, or cloak that defines their silhouette.",
    name: "All characters wear an iconic longcoat, cape, or cloak",
    characters: [
      { name: "Superman", origin: "DC Comics", wikiSlug: "Superman", hint: "Man of Steel soaring above Metropolis in a flowing red cape", traitVerification: "Wears a bright crimson cape with the yellow S-shield emblem" },
      { name: "Batman", origin: "DC Comics", wikiSlug: "Batman", hint: "Dark Knight gliding over Gotham rooftops", traitVerification: "Defined by his scalloped black bat-wing cape" },
      { name: "Darth Vader", origin: "Star Wars", wikiSlug: "Darth_Vader", hint: "Imperial enforcer striding down corridors in billowing black robes", traitVerification: "Wears a sweeping floor-length black armor cape" },
      { name: "Count Dracula", origin: "Bram Stoker / Gothic Horror", wikiSlug: "Count_Dracula", hint: "Transylvanian vampire lord of the night", traitVerification: "Iconic high-collared black cloak lined in crimson" },
      { name: "Doctor Strange", origin: "Marvel", wikiSlug: "Doctor_Strange", hint: "Sorcerer Supreme accompanied by a sentient crimson garment", traitVerification: "Wears the enchanted red Cloak of Levitation" },
      { name: "Neo", origin: "The Matrix", wikiSlug: "Neo_(The_Matrix)", hint: "The One dodging bullets in slow motion", traitVerification: "Iconic floor-length black trench coat and sunglasses" },
      { name: "Severus Snape", origin: "Harry Potter", wikiSlug: "Severus_Snape", hint: "Hogwarts Potions Master striding down dungeon corridors", traitVerification: "Billowing black teaching cloak defines his silhouette" },
      { name: "Thor", origin: "Marvel", wikiSlug: "Thor_(Marvel_Comics)", hint: "Asgardian God of Thunder wielding Mjolnir", traitVerification: "Wears a heroic flowing crimson battle cape" },
      { name: "Little Red Riding Hood", origin: "Fairy Tale Folklore", wikiSlug: "Little_Red_Riding_Hood", hint: "Forest traveler visiting her grandmother", traitVerification: "Named after her iconic red hooded cloak" },
      { name: "Sherlock Holmes", origin: "Arthur Conan Doyle", wikiSlug: "Sherlock_Holmes", hint: "London detective striding through Baker Street fog", traitVerification: "Famous for his caped Inverness coat silhouette" },
      { name: "Lando Calrissian", origin: "Star Wars", wikiSlug: "Lando_Calrissian", hint: "Smooth-talking Cloud City administrator and gambler", traitVerification: "Maintains a whole closet of signature flowing capes" },
      { name: "Gandalf", origin: "The Lord of the Rings", wikiSlug: "Gandalf", hint: "Wandering wizard of Middle-earth", traitVerification: "Wears a long travelling cloak of grey or white" }
    ]
  },
  {
    id: "canonical-romance",
    commonalityIds: [13],
    keywords: ["spouse or a canonical romantic partner"],
    trait: "Both characters have a spouse or a canonical romantic partner.",
    name: "All characters have a spouse or canonical romantic partner",
    characters: [
      { name: "Shrek", origin: "DreamWorks", wikiSlug: "Shrek_(character)", hint: "Swamp ogre who rescued a princess from a dragon", traitVerification: "Happily married to Princess Fiona" },
      { name: "Homer Simpson", origin: "The Simpsons", wikiSlug: "Homer_Simpson", hint: "Springfield patriarch loving donuts and Duff beer", traitVerification: "Married to Marge Simpson for decades" },
      { name: "Gomez Addams", origin: "The Addams Family", wikiSlug: "Gomez_Addams", hint: "Macabre gentleman passionately devoted to his wife", traitVerification: "Madly in love with his wife Morticia Addams" },
      { name: "Han Solo", origin: "Star Wars", wikiSlug: "Han_Solo", hint: 'Smuggler captain who answered "I know"', traitVerification: "Romantic partner and husband to Princess Leia Organa" },
      { name: "Mickey Mouse", origin: "Disney", wikiSlug: "Mickey_Mouse", hint: "Cheerful cartoon mouse in red shorts", traitVerification: "Lifelong romantic partner of Minnie Mouse" },
      { name: "WALL-E", origin: "Pixar", wikiSlug: "WALL-E_(character)", hint: "Lonely waste-compacting robot collecting human trinkets", traitVerification: "Devoted romantic partner to the sleek probe robot EVE" },
      { name: "Bob Parr (Mr. Incredible)", origin: "The Incredibles", wikiSlug: "Mr._Incredible", hint: "Super-strong suburban superhero", traitVerification: "Married to Helen Parr (Elastigirl)" },
      { name: "Aragorn", origin: "The Lord of the Rings", wikiSlug: "Aragorn", hint: "King of Gondor who wed an Elven maiden", traitVerification: "Canonical romantic partner and husband of Arwen Evenstar" },
      { name: "Kermit the Frog", origin: "The Muppets", wikiSlug: "Kermit_the_Frog", hint: "Banjo-strumming frog running a variety show", traitVerification: "Longtime canonical romantic partner of Miss Piggy" },
      { name: "Popeye the Sailor", origin: "E. C. Segar", wikiSlug: "Popeye", hint: "Spinach-eating sailor fighting Bluto", traitVerification: "Sweetheart and canonical partner of Olive Oyl" },
      { name: "Spider-Man (Peter Parker)", origin: "Marvel", wikiSlug: "Spider-Man", hint: "Web-slinging photographer from Queens", traitVerification: "Iconic romance and marriage with Mary Jane Watson" },
      { name: "Morticia Addams", origin: "The Addams Family", wikiSlug: "Morticia_Addams", hint: "Gothic matriarch who cuts buds off roses", traitVerification: "Devoted wife of Gomez Addams" }
    ]
  },
  {
    id: "avenging-family",
    commonalityIds: [15],
    keywords: ["avenging a lost family member"],
    trait: "Both characters are motivated by avenging a lost family member.",
    name: "All characters are motivated by avenging a lost family member",
    characters: [
      { name: "Inigo Montoya", origin: "The Princess Bride", wikiSlug: "Inigo_Montoya", hint: "Master fencer hunting the six-fingered man", traitVerification: "Devoted his life to avenging the murder of his father Domingo" },
      { name: "Batman (Bruce Wayne)", origin: "DC Comics", wikiSlug: "Batman", hint: "Billionaire vigilante haunted by Crime Alley", traitVerification: "Swore a lifelong crusade after his parents were murdered before him" },
      { name: "Maximus Decimus Meridius", origin: "Gladiator", wikiSlug: "Maximus_Decimus_Meridius", hint: "Roman general turned arena champion", traitVerification: "Driven to avenge the slaughter of his wife and son by Commodus" },
      { name: "Simba", origin: "The Lion King", wikiSlug: "Simba", hint: "Lion prince returning to reclaim Pride Rock", traitVerification: "Confronts Scar to avenge the murder of his father Mufasa" },
      { name: "Arya Stark", origin: "Game of Thrones", wikiSlug: "Arya_Stark", hint: "Young Stark reciting a nightly list of names", traitVerification: "Trains as an assassin to avenge the deaths of her father and family" },
      { name: "Sasuke Uchiha", origin: "Naruto", wikiSlug: "Sasuke_Uchiha", hint: "Sharingan prodigy obsessed with confronting his older brother", traitVerification: "Entire early arc is driven by avenging his slaughtered clan and parents" },
      { name: "Black Panther (T'Challa)", origin: "Marvel", wikiSlug: "Black_Panther_(character)", hint: "Wakandan king tracking down a bomber in Civil War", traitVerification: "Hunts the assassin responsible for the death of his father King T'Chaka" },
      { name: "Kratos", origin: "God of War", wikiSlug: "Kratos_(God_of_War)", hint: "Ghost of Sparta wielding the Blades of Chaos", traitVerification: "Waged war against Olympus to avenge his slain wife and daughter" },
      { name: "Harry Potter", origin: "Harry Potter", wikiSlug: "Harry_Potter_(character)", hint: "Boy wizard destined to face the Dark Lord", traitVerification: "Confronts Lord Voldemort who murdered his parents James and Lily" },
      { name: "Beatrix Kiddo (The Bride)", origin: "Kill Bill", wikiSlug: "Beatrix_Kiddo", hint: "Yellow-jumpsuit swordswoman crossing names off a list", traitVerification: "Hunts the Deadly Viper Assassination Squad to avenge her unborn child" },
      { name: "Magneto", origin: "Marvel / X-Men", wikiSlug: "Magneto_(Marvel_Comics)", hint: "Master of magnetism shaped by wartime tragedy", traitVerification: "Motivated by avenging his murdered mother and lost family" },
      { name: "John Wick", origin: "John Wick", wikiSlug: "John_Wick", hint: "Retired hitman returning to the underworld", traitVerification: "Goes on a relentless crusade over the last gift left by his late wife" }
    ]
  },
  {
    id: "iconic-vehicles",
    commonalityIds: [28],
    keywords: ["iconic, modified vehicle, mount, or starship"],
    trait: "Both characters travel in an iconic, modified vehicle, mount, or starship.",
    name: "All characters travel in an iconic vehicle, mount, or starship",
    characters: [
      { name: "Han Solo", origin: "Star Wars", wikiSlug: "Han_Solo", hint: "Smuggler boasting of the Kessel Run in twelve parsecs", traitVerification: "Pilots the heavily modified freighter Millennium Falcon" },
      { name: "Batman", origin: "DC Comics", wikiSlug: "Batman", hint: "Gotham vigilante speeding out of a hidden cave", traitVerification: "Drives the heavily armed, jet-powered Batmobile" },
      { name: "Doc Brown", origin: "Back to the Future", wikiSlug: "Doc_Brown", hint: "Scientist needing 88 miles per hour and 1.21 gigawatts", traitVerification: "Built a time machine out of a stainless-steel DeLorean DMC-12" },
      { name: "The Doctor", origin: "Doctor Who", wikiSlug: "The_Doctor_(Doctor_Who)", hint: "Time Lord traveling in something bigger on the inside", traitVerification: "Pilots the blue police-box timeship known as the TARDIS" },
      { name: "James Bond", origin: "007 / Ian Fleming", wikiSlug: "James_Bond", hint: "MI6 secret agent equipped by Q Branch", traitVerification: "Drives the gadget-laden silver Aston Martin DB5" },
      { name: "Captain Jack Sparrow", origin: "Pirates of the Caribbean", wikiSlug: "Jack_Sparrow", hint: "Pirate obsessed with regaining command of his ship", traitVerification: "Captains the fastest black-sailed ship in the Caribbean, the Black Pearl" },
      { name: "Captain James T. Kirk", origin: "Star Trek", wikiSlug: "James_T._Kirk", hint: "Starfleet commander exploring strange new worlds", traitVerification: "Commands the iconic starship USS Enterprise" },
      { name: "Dominic Toretto", origin: "Fast & Furious", wikiSlug: "Dominic_Toretto", hint: "Street racer living life a quarter mile at a time", traitVerification: "Famous for driving his supercharged black 1970 Dodge Charger" },
      { name: "Shaggy Rogers", origin: "Scooby-Doo", wikiSlug: "Shaggy_Rogers", hint: "Mystery-solving teen traveling with four friends", traitVerification: "Travels everywhere in the painted green-and-blue Mystery Machine van" },
      { name: "Mario", origin: "Nintendo / Mario Kart", wikiSlug: "Mario", hint: "Mushroom Kingdom racer dodging blue shells", traitVerification: "Races across rainbow tracks in his signature red Kart" },
      { name: "Luke Skywalker", origin: "Star Wars", wikiSlug: "Luke_Skywalker", hint: "Rebel pilot who destroyed the first Death Star", traitVerification: "Flew his iconic Red Five T-65 X-Wing starfighter" },
      { name: "Ghost Rider", origin: "Marvel", wikiSlug: "Ghost_Rider", hint: "Flaming-skulled Spirit of Vengeance", traitVerification: "Rides the supernatural Hell Cycle leaving trails of fire" }
    ]
  },
  {
    id: "morally-grey-antiheroes",
    commonalityIds: [35],
    keywords: ["morally grey antiheroes"],
    trait: "Both characters are morally grey antiheroes.",
    name: "All characters are morally grey antiheroes",
    characters: [
      { name: "Deadpool (Wade Wilson)", origin: "Marvel", wikiSlug: "Deadpool", hint: "Wisecracking mercenary taking paid contracts", traitVerification: "Violent mercenary who oscillates between selfish jobs and heroism" },
      { name: "Han Solo", origin: "Star Wars", wikiSlug: "Han_Solo", hint: "Corellian smuggler who shot first in Mos Eisley", traitVerification: "Cynical smuggler-for-hire who reluctantly fights for the Rebellion" },
      { name: "Wolverine (Logan)", origin: "Marvel / X-Men", wikiSlug: "Wolverine_(character)", hint: "Adamantium-clawed loner with a berserker rage", traitVerification: "Brooding, lethal mutant willing to cross lines other heroes will not" },
      { name: "Captain Jack Sparrow", origin: "Pirates of the Caribbean", wikiSlug: "Jack_Sparrow", hint: "Double-crossing pirate guided by a strange compass", traitVerification: "Self-serving trickster pirate who switches alliances constantly" },
      { name: "Venom (Eddie Brock)", origin: "Marvel", wikiSlug: "Venom_(character)", hint: "Symbiote-bonded Lethal Protector of San Francisco", traitVerification: "Brutal vigilante who eats villains while protecting innocents" },
      { name: "Severus Snape", origin: "Harry Potter", wikiSlug: "Severus_Snape", hint: "Bitter double agent working between Dumbledore and Voldemort", traitVerification: "Cruel yet secretly brave spy operating deep in moral shadows" },
      { name: "Catwoman (Selina Kyle)", origin: "DC Comics", wikiSlug: "Catwoman", hint: "Gotham jewel thief walking the line between crook and ally", traitVerification: "Master burglar who steals from the rich yet often helps Batman" },
      { name: "Geralt of Rivia", origin: "The Witcher", wikiSlug: "Geralt_of_Rivia", hint: "Monster hunter claiming neutrality for coin", traitVerification: "Pragmatic witcher navigating lesser evils in a brutal world" },
      { name: "Loki", origin: "Marvel", wikiSlug: "Loki_(Marvel_Cinematic_Universe)", hint: "God of Mischief flipping between villainy and sacrifice", traitVerification: "Scheming trickster who constantly shifts between foe and ally" },
      { name: "The Punisher (Frank Castle)", origin: "Marvel", wikiSlug: "Punisher", hint: "Skull-vested vigilante waging a one-man war on crime", traitVerification: "Ruthless antihero dispensing lethal justice outside the law" },
      { name: "Tony Soprano", origin: "The Sopranos", wikiSlug: "Tony_Soprano", hint: "New Jersey mob boss attending therapy sessions", traitVerification: "Iconic television antihero balancing family life and organized crime" },
      { name: "Walter White", origin: "Breaking Bad", wikiSlug: "Walter_White_(Breaking_Bad)", hint: "Chemistry teacher descending into a criminal empire", traitVerification: "Complex antihero rationalizing criminal acts to provide for his family" }
    ]
  },
  {
    id: "redeemed-villains",
    commonalityIds: [36],
    keywords: ["originally introduced as villains before undergoing redemption"],
    trait: "Both characters were originally introduced as villains before undergoing redemption.",
    name: "All characters started as villains before undergoing redemption",
    characters: [
      { name: "Prince Zuko", origin: "Avatar: The Last Airbender", wikiSlug: "Zuko", hint: "Fire Nation prince hunting the Avatar across the globe", traitVerification: "Began as the relentless antagonist before becoming Aang's firebending teacher" },
      { name: "Darth Vader", origin: "Star Wars", wikiSlug: "Darth_Vader", hint: "Galactic Empire enforcer who turned against the Emperor", traitVerification: "Introduced as the ultimate villain before saving Luke and redeeming himself" },
      { name: "Vegeta", origin: "Dragon Ball", wikiSlug: "Vegeta", hint: "Saiyan prince who arrived on Earth to conquer it", traitVerification: "Started as a ruthless planetary invader before becoming Earth's defender" },
      { name: "Megamind", origin: "DreamWorks", wikiSlug: "Megamind", hint: "Blue-skinned arch-nemesis of Metro Man", traitVerification: "Began as Metro City's supervillain before becoming its true protector" },
      { name: "Gru", origin: "Despicable Me", wikiSlug: "Gru", hint: "Mastermind who plotted to steal the Moon", traitVerification: "Started as a supervillain before adopting three girls and turning heroic" },
      { name: "Loki", origin: "Marvel", wikiSlug: "Loki_(Marvel_Cinematic_Universe)", hint: "Asgardian trickster who led the invasion of New York", traitVerification: "Evolved from Avengers antagonist into a selfless savior of the multiverse" },
      { name: "Piccolo", origin: "Dragon Ball", wikiSlug: "Piccolo_(Dragon_Ball)", hint: "Demon King's reincarnation turned devoted mentor to Gohan", traitVerification: "Introduced as Goku's mortal enemy before sacrificing himself to save Gohan" },
      { name: "Nebula", origin: "Marvel / Guardians of the Galaxy", wikiSlug: "Nebula_(character)", hint: "Cybernetic daughter of Thanos seeking her sister's defeat", traitVerification: "Started as a hostile assassin before joining the Guardians and Avengers" },
      { name: "Winter Soldier (Bucky Barnes)", origin: "Marvel", wikiSlug: "Bucky_Barnes", hint: "Brainwashed Hydra assassin fighting Captain America", traitVerification: "Introduced as a deadly antagonist before reclaiming his heroism" },
      { name: "Catwoman (Selina Kyle)", origin: "DC Comics", wikiSlug: "Catwoman", hint: "Gotham cat burglar turned protector of the East End", traitVerification: "Debuted as a Batman villain before becoming his recurring ally" },
      { name: "Severus Snape", origin: "Harry Potter", wikiSlug: "Severus_Snape", hint: "Former Death Eater secretly protecting Lily's son", traitVerification: "Left Voldemort's dark ranks to risk everything as a double agent" },
      { name: "The Terminator (T-800)", origin: "The Terminator", wikiSlug: "The_Terminator_(character)", hint: "Cybernetic killer reprogrammed to protect John Connor", traitVerification: "Iconic horror villain of the first film who became the hero of Judgment Day" }
    ]
  },
  {
    id: "resurrected-characters",
    commonalityIds: [40],
    keywords: ["died and were resurrected"],
    trait: "Both characters died and were resurrected through supernatural or scientific means.",
    name: "All characters died and were resurrected",
    characters: [
      { name: "Jon Snow", origin: "Game of Thrones", wikiSlug: "Jon_Snow_(character)", hint: "Lord Commander betrayed by his own Night's Watch brothers", traitVerification: "Stabbed to death at Castle Black and resurrected by Melisandre" },
      { name: "Gandalf", origin: "The Lord of the Rings", wikiSlug: "Gandalf", hint: "Wizard who fell battling the Balrog in Moria", traitVerification: "Died fighting the Balrog and was sent back as Gandalf the White" },
      { name: "Buffy Summers", origin: "Buffy the Vampire Slayer", wikiSlug: "Buffy_Summers", hint: "Sunnydale Chosen One who saved the world a lot", traitVerification: "Died twice and was resurrected by both CPR and Willow's magic ritual" },
      { name: "Goku", origin: "Dragon Ball", wikiSlug: "Goku", hint: "Earth-raised Saiyan hero who trains in Other World", traitVerification: "Died multiple times and was wished back to life with the Dragon Balls" },
      { name: "Superman", origin: "DC Comics", wikiSlug: "Superman", hint: "Kryptonian champion who fell fighting Doomsday", traitVerification: "Killed by Doomsday and revived via Kryptonian regeneration technology" },
      { name: "Spock", origin: "Star Trek", wikiSlug: "Spock", hint: "Vulcan officer who gave his life in the engine room", traitVerification: "Died saving the Enterprise and was regenerated on the Genesis Planet" },
      { name: "Frankenstein's Monster", origin: "Mary Shelley", wikiSlug: "Frankenstein%27s_monster", hint: "Patchwork creature brought to life in a storm", traitVerification: "Assembled from dead remains and animated through galvanism" },
      { name: "Captain Hector Barbossa", origin: "Pirates of the Caribbean", wikiSlug: "Hector_Barbossa", hint: "Apple-craving pirate captain shot by Jack Sparrow", traitVerification: "Killed on Isla de Muerta and magically resurrected by Tia Dalma" },
      { name: "RoboCop (Alex Murphy)", origin: "RoboCop", wikiSlug: "RoboCop_(character)", hint: "Detroit police officer rebuilt in titanium armor", traitVerification: "Declared clinically dead before Omni Consumer Products revived him as a cyborg" },
      { name: "Neo", origin: "The Matrix", wikiSlug: "Neo_(The_Matrix)", hint: "Hacker shot dead in a hallway by Agent Smith", traitVerification: "Flatlined in the real world before reviving as The One" },
      { name: "Harry Potter", origin: "Harry Potter", wikiSlug: "Harry_Potter_(character)", hint: "Teenage wizard struck by the Killing Curse in the Forbidden Forest", traitVerification: "Struck dead by Voldemort's curse and returned from limbo to finish the battle" },
      { name: "Jason Todd (Red Hood)", origin: "DC Comics", wikiSlug: "Jason_Todd", hint: "Second Robin beaten by the Joker in a warehouse", traitVerification: "Killed by the Joker and brought back to life via the Lazarus Pit" }
    ]
  },
  {
    id: "brand-mascots",
    commonalityIds: [46],
    keywords: ["commercial or food brand mascots"],
    trait: "Both characters serve as commercial or food brand mascots.",
    name: "All characters are commercial or food brand mascots",
    characters: [
      { name: "Ronald McDonald", origin: "McDonald's", wikiSlug: "Ronald_McDonald", hint: "Red-haired clown in a yellow jumpsuit and big red shoes", traitVerification: "World-famous fast food mascot of McDonald's" },
      { name: "Tony the Tiger", origin: "Kellogg's Frosted Flakes", wikiSlug: "Tony_the_Tiger", hint: `Red-bandana tiger proclaiming "They're Gr-r-reat!"`, traitVerification: "Iconic breakfast cereal mascot for Frosted Flakes" },
      { name: "Colonel Sanders", origin: "KFC", wikiSlug: "Colonel_Sanders", hint: "White-suited Southern gentleman with string tie and goatee", traitVerification: "Face and brand mascot of Kentucky Fried Chicken" },
      { name: "Kool-Aid Man", origin: "Kool-Aid", wikiSlug: "Kool-Aid_Man", hint: "Giant smiling glass pitcher bursting through brick walls", traitVerification: 'Beverage brand mascot famous for shouting "Oh yeah!"' },
      { name: "Pillsbury Doughboy", origin: "Pillsbury", wikiSlug: "Pillsbury_Doughboy", hint: "Chubby white chef figure who giggles when poked", traitVerification: "Beloved baking brand mascot Poppin' Fresh" },
      { name: "Michelin Man (Bibendum)", origin: "Michelin", wikiSlug: "Michelin_Man", hint: "Jolly white humanoid stacked entirely out of white tires", traitVerification: "Century-old mascot of the Michelin tire company" },
      { name: "Chester Cheetah", origin: "Cheetos", wikiSlug: "Chester_Cheetah", hint: `Cool sunglasses-wearing feline saying "It ain't easy being cheesy"`, traitVerification: "Official snack mascot for Frito-Lay Cheetos" },
      { name: "Mr. Peanut", origin: "Planters", wikiSlug: "Mr._Peanut", hint: "Dapper legume wearing a monocle, spats, and top hat", traitVerification: "Long-running advertising mascot of Planters nuts" },
      { name: "Toucan Sam", origin: "Kellogg's Froot Loops", wikiSlug: "Toucan_Sam", hint: 'Colorful tropical bird telling kids to "Follow your nose!"', traitVerification: "Animated bird mascot for Froot Loops cereal" },
      { name: "GEICO Gecko", origin: "GEICO", wikiSlug: "GEICO_Gecko", hint: "Small green lizard with a charming Cockney accent", traitVerification: "Insurance brand spokesperson saving drivers 15 percent or more" },
      { name: "Cap'n Crunch", origin: "Quaker Oats", wikiSlug: "Cap%27n_Crunch", hint: "Blue-coated naval captain sailing the S.S. Guppy", traitVerification: "Iconic breakfast cereal brand mascot" },
      { name: "Jolly Green Giant", origin: "Green Giant", wikiSlug: "Jolly_Green_Giant", hint: 'Towering leafy titan booming "Ho, ho, ho!"', traitVerification: "Vegetable brand mascot of Green Giant" }
    ]
  },
  {
    id: "food-obsessed",
    commonalityIds: [47],
    keywords: ["obsessive love for a specific food or drink"],
    trait: "Both characters have an obsessive love for a specific food or drink (e.g., ramen, chimichangas, coffee).",
    name: "All characters have an obsessive love for a specific food or drink",
    characters: [
      { name: "Garfield", origin: "Jim Davis", wikiSlug: "Garfield_(character)", hint: "Lazy orange tabby who hates Mondays", traitVerification: "Famously obsessed with eating trays of lasagna" },
      { name: "Cookie Monster", origin: "Sesame Street", wikiSlug: "Cookie_Monster", hint: 'Furry blue Muppet singing "C is for..."', traitVerification: "Devotes his entire existence to devouring chocolate chip cookies" },
      { name: "Winnie the Pooh", origin: "A. A. Milne / Disney", wikiSlug: "Winnie-the-Pooh", hint: "Bear of very little brain wearing a red shirt", traitVerification: "Constantly getting stuck in tight spots chasing pots of honey" },
      { name: "Homer Simpson", origin: "The Simpsons", wikiSlug: "Homer_Simpson", hint: "Springfield safety inspector drooling loudly", traitVerification: "Iconically obsessed with pink-frosted donuts and Duff beer" },
      { name: "Popeye the Sailor", origin: "E. C. Segar", wikiSlug: "Popeye", hint: "Squinting mariner with anchor tattoos", traitVerification: "Carries cans of spinach everywhere for instant super-strength" },
      { name: "Naruto Uzumaki", origin: "Naruto", wikiSlug: "Naruto_Uzumaki", hint: "Orange-clad Hidden Leaf ninja dreaming of becoming Hokage", traitVerification: "Obsessed with bowls of Ichiraku miso pork ramen" },
      { name: "Paddington Bear", origin: "Michael Bond", wikiSlug: "Paddington_Bear", hint: "Polite Peruvian bear wearing a blue duffle coat", traitVerification: "Always keeps a marmalade sandwich tucked under his hat" },
      { name: "Deadpool", origin: "Marvel", wikiSlug: "Deadpool", hint: "Crimson-suited mercenary breaking the fourth wall", traitVerification: "Famously obsessed with chimichangas and tacos" },
      { name: "Scooby-Doo", origin: "Scooby-Doo", wikiSlug: "Scooby-Doo_(character)", hint: "Easily frightened talking Great Dane", traitVerification: "Will face any monster if bribed with Scooby Snacks" },
      { name: "Michelangelo", origin: "Teenage Mutant Ninja Turtles", wikiSlug: "Michelangelo_(Teenage_Mutant_Ninja_Turtles)", hint: "Orange-masked party-dude ninja turtle", traitVerification: "Lives and breathes for hot slices of bizarrely topped pizza" },
      { name: "Agent Dale Cooper", origin: "Twin Peaks", wikiSlug: "Dale_Cooper", hint: "Quirky FBI agent investigating a Pacific Northwest town", traitVerification: 'Rapturously obsessed with "damn fine" black coffee and cherry pie' },
      { name: "Bugs Bunny", origin: "Looney Tunes", wikiSlug: "Bugs_Bunny", hint: "Clever grey hare outwitting Elmer Fudd", traitVerification: "Perpetually chomping on crisp orange carrots" }
    ]
  },
  {
    id: "mad-scientists",
    commonalityIds: [53],
    keywords: ["eccentric, mad scientists"],
    trait: "Both characters are eccentric, mad scientists responsible for their own problems.",
    name: "All characters are eccentric mad scientists",
    characters: [
      { name: "Rick Sanchez", origin: "Rick and Morty", wikiSlug: "Rick_Sanchez", hint: "Portal-gun-toting grandpa dragging his grandson across dimensions", traitVerification: "Chaotic genius mad scientist whose inventions constantly backfire" },
      { name: "Victor Frankenstein", origin: "Mary Shelley", wikiSlug: "Victor_Frankenstein", hint: "Obsessive scholar stitching together a living creature", traitVerification: "The literary archetype of the hubristic mad scientist" },
      { name: "Doc Brown", origin: "Back to the Future", wikiSlug: "Doc_Brown", hint: "Wild-haired inventor who accidentally strands Marty in 1955", traitVerification: "Eccentric scientist whose time machine creates paradoxes" },
      { name: "Dr. Heinz Doofenshmirtz", origin: "Phineas and Ferb", wikiSlug: "Dr._Heinz_Doofenshmirtz", hint: 'Tri-State Area schemer building machines ending in "-inator"', traitVerification: "Comedic mad scientist who puts self-destruct buttons on every invention" },
      { name: "Dr. Eggman (Robotnik)", origin: "Sonic the Hedgehog", wikiSlug: "Doctor_Eggman", hint: "Mustachioed genius with an IQ of 300 building robot armies", traitVerification: "Classic mad scientist whose mechanical schemes are perpetually thwarted" },
      { name: "Professor Farnsworth", origin: "Futurama", wikiSlug: "Professor_Farnsworth", hint: "160-year-old owner of Planet Express inventing doomsday devices", traitVerification: "Senile mad scientist hoarding dangerous gizmos in New New York" },
      { name: "Dexter", origin: "Dexter's Laboratory", wikiSlug: "Dexter%27s_Laboratory", hint: "Lab-coat boy genius whose sister Dee Dee pushes every button", traitVerification: "Boy mad scientist whose secret lab experiments constantly explode" },
      { name: "Dr. Henry Jekyll", origin: "Robert Louis Stevenson", wikiSlug: "Dr._Jekyll_and_Mr._Hyde_(character)", hint: "Victorian chemist brewing a personality-splitting serum", traitVerification: "Scientist who unleashes Mr. Hyde through his own reckless experiment" },
      { name: "Bruce Banner", origin: "Marvel", wikiSlug: "Hulk", hint: "Nuclear physicist caught in his own gamma bomb blast", traitVerification: "Brilliant scientist whose gamma experiment cursed him with the Hulk" },
      { name: "Doctor Octopus (Otto Octavius)", origin: "Marvel / Spider-Man", wikiSlug: "Doctor_Octopus", hint: "Physicist fused to four mechanical tentacles", traitVerification: "Eccentric scientist transformed by his own lab accident" },
      { name: "Jimmy Neutron", origin: "The Adventures of Jimmy Neutron", wikiSlug: "Jimmy_Neutron", hint: 'Swirl-haired boy genius having "brain blasts"', traitVerification: "Young mad scientist whose gadgets routinely threaten Retroville" },
      { name: "Dr. Neo Cortex", origin: "Crash Bandicoot", wikiSlug: "Doctor_Neo_Cortex", hint: 'Big-headed villain with a giant "N" tattooed on his forehead', traitVerification: "Mad scientist who accidentally created his own nemesis Crash Bandicoot" }
    ]
  },
  {
    id: "white-gloves",
    commonalityIds: [57],
    keywords: ["white cartoon or butler-style gloves"],
    trait: "Both characters wear white cartoon or butler-style gloves.",
    name: "All characters wear white cartoon or butler-style gloves",
    characters: [
      { name: "Mickey Mouse", origin: "Disney", wikiSlug: "Mickey_Mouse", hint: "World-famous mouse who debuted in Steamboat Willie", traitVerification: "Pioneered the classic four-fingered white cartoon gloves" },
      { name: "Mario", origin: "Nintendo", wikiSlug: "Mario", hint: "Jumping plumber in blue overalls and a red cap", traitVerification: "Always wears chunky white gloves on every adventure" },
      { name: "Sonic the Hedgehog", origin: "Sega", wikiSlug: "Sonic_the_Hedgehog_(character)", hint: "Supersonic blue hedgehog in red sneakers", traitVerification: "Wears white cuffed cartoon gloves in every game" },
      { name: "Bugs Bunny", origin: "Looney Tunes", wikiSlug: "Bugs_Bunny", hint: "Carrot-munching rabbit popping out of a rabbit hole", traitVerification: "Wears classic white cartoon gloves" },
      { name: "Goofy", origin: "Disney", wikiSlug: "Goofy", hint: 'Clumsy tall dog saying "Gawrsh!"', traitVerification: "Always wears oversized white cartoon gloves" },
      { name: "Luigi", origin: "Nintendo", wikiSlug: "Luigi", hint: "Green-capped ghost-hunting younger brother", traitVerification: "Wears white gloves matching his brother Mario" },
      { name: "Minnie Mouse", origin: "Disney", wikiSlug: "Minnie_Mouse", hint: "Polka-dot bow-wearing Disney icon", traitVerification: "Always wears crisp white cartoon gloves" },
      { name: "Alfred Pennyworth", origin: "DC Comics / Batman", wikiSlug: "Alfred_Pennyworth", hint: "Loyal British butler managing Wayne Manor and the Batcave", traitVerification: "Classically wears formal white butler gloves while serving" },
      { name: "Pinocchio", origin: "Disney / Carlo Collodi", wikiSlug: "Pinocchio", hint: "Wooden puppet whose nose grows when he lies", traitVerification: "Wears white cartoon gloves in Disney's classic design" },
      { name: "Roger Rabbit", origin: "Who Framed Roger Rabbit", wikiSlug: "Roger_Rabbit", hint: "Zany Toontown star married to Jessica Rabbit", traitVerification: "Wears bright white cartoon gloves and red overalls" },
      { name: "Cuphead", origin: "Cuphead", wikiSlug: "Cuphead", hint: "1930s rubber-hose hero with a straw sticking out of his head", traitVerification: "Wears classic white rubber-hose cartoon gloves" },
      { name: "Tuxedo Mask", origin: "Sailor Moon", wikiSlug: "Tuxedo_Mask", hint: "Rose-throwing masked gentleman in formal evening wear", traitVerification: "Wears formal white evening gloves with his tuxedo and cape" }
    ]
  },
  {
    id: "purple-pink-design",
    commonalityIds: [60],
    keywords: ["predominantly purple or pink"],
    trait: "Both characters are predominantly purple or pink in character design or wardrobe.",
    name: "All characters are predominantly purple or pink",
    characters: [
      { name: "Kirby", origin: "Nintendo", wikiSlug: "Kirby_(character)", hint: "Round puffball who inhales foes to copy their powers", traitVerification: "Bright pink spherical hero of Dream Land" },
      { name: "Barney the Dinosaur", origin: "Barney & Friends", wikiSlug: "Barney_%26_Friends", hint: 'Friendly T-Rex singing "I love you, you love me"', traitVerification: "Iconic bright purple dinosaur with a green belly" },
      { name: "Thanos", origin: "Marvel", wikiSlug: "Thanos", hint: "Mad Titan snapping away half of all life", traitVerification: "Towering purple-skinned alien warlord" },
      { name: "Pink Panther", origin: "The Pink Panther", wikiSlug: "Pink_Panther_(character)", hint: "Smooth, silent feline accompanied by a jazzy saxophone theme", traitVerification: "Entirely pink animated panther" },
      { name: "Patrick Star", origin: "SpongeBob SquarePants", wikiSlug: "Patrick_Star", hint: "Dim-witted sea star living under a rock in Bikini Bottom", traitVerification: "Bright pink starfish wearing green-and-purple shorts" },
      { name: "Grimace", origin: "McDonaldland", wikiSlug: "McDonaldland", hint: "Lovable round milkshake-loving McDonald's mascot", traitVerification: "Large fuzzy purple teardrop-shaped character" },
      { name: "Princess Peach", origin: "Nintendo / Super Mario", wikiSlug: "Princess_Peach", hint: "Ruler of the Mushroom Kingdom often rescued from Bowser", traitVerification: "Always wears her signature frilly pink royal gown" },
      { name: "Jigglypuff", origin: "Pokemon", wikiSlug: "Jigglypuff", hint: "Balloon Pokemon that sings crowds to sleep and draws on their faces", traitVerification: "Round pastel-pink singing Pokemon" },
      { name: "Peppa Pig", origin: "Peppa Pig", wikiSlug: "Peppa_Pig", hint: "Cheeky British piglet who loves jumping in muddy puddles", traitVerification: "Bright pink cartoon piglet" },
      { name: "Spyro the Dragon", origin: "Spyro", wikiSlug: "Spyro_(character)", hint: "Fiery young dragon gliding across Artisan realms", traitVerification: "Distinctive vibrant purple scales with golden horns" },
      { name: "Majin Buu", origin: "Dragon Ball", wikiSlug: "Majin_Buu", hint: "Bubblegum-colored magical destroyer who loves candy", traitVerification: "Bright pink genie-like alien creature" },
      { name: "Waluigi", origin: "Nintendo / Super Mario", wikiSlug: "Waluigi", hint: 'Lanky, mustachioed rival shouting "Wah!"', traitVerification: "Dressed head-to-toe in purple shirt, purple cap, and dark overalls" }
    ]
  },
  {
    id: "prehistoric-beings",
    commonalityIds: [61],
    keywords: ["prehistoric beings"],
    trait: "Both characters are prehistoric beings (dinosaurs, cavemen, or ancient fossils).",
    name: "All characters are prehistoric beings (dinosaurs or cavemen)",
    characters: [
      { name: "Fred Flintstone", origin: "The Flintstones", wikiSlug: "Fred_Flintstone", hint: 'Bedrock quarry worker shouting "Yabba Dabba Doo!"', traitVerification: "Stone Age caveman driving a foot-powered car" },
      { name: "Barney Rubble", origin: "The Flintstones", wikiSlug: "Barney_Rubble", hint: "Fred Flintstone's loyal giggling next-door neighbor", traitVerification: "Prehistoric Bedrock caveman in a brown tunic" },
      { name: "Yoshi", origin: "Nintendo / Super Mario", wikiSlug: "Yoshi", hint: "Green flutter-jumping steed with a long sticky tongue", traitVerification: "Prehistoric dinosaur companion of Mario" },
      { name: "Rex", origin: "Toy Story", wikiSlug: "Toy_Story", hint: "Anxious green plastic dinosaur afraid of not being scary enough", traitVerification: "Tyrannosaurus rex dinosaur character in Andy's room" },
      { name: "Barney the Dinosaur", origin: "Barney & Friends", wikiSlug: "Barney_%26_Friends", hint: "Singing purple T-Rex beloved by preschoolers", traitVerification: "Anthropomorphic Tyrannosaurus rex dinosaur" },
      { name: "Littlefoot", origin: "The Land Before Time", wikiSlug: "The_Land_Before_Time", hint: "Young longneck journeying to the Great Valley", traitVerification: "Prehistoric Apatosaurus dinosaur searching for his herd" },
      { name: "Godzilla", origin: "Toho", wikiSlug: "Godzilla", hint: "Radioactive kaiju stomping through Tokyo", traitVerification: "Prehistoric sea-dwelling reptile awakened by nuclear testing" },
      { name: "Manny", origin: "Ice Age", wikiSlug: "Ice_Age_(2002_film)", hint: "Grumpy woolly mammoth protecting his unlikely herd", traitVerification: "Prehistoric Ice Age woolly mammoth" },
      { name: "Sid the Sloth", origin: "Ice Age", wikiSlug: "Ice_Age_(2002_film)", hint: "Fast-talking prehistoric ground sloth", traitVerification: "Prehistoric Pleistocene megatherium ground sloth" },
      { name: "Blue", origin: "Jurassic World", wikiSlug: "Jurassic_World", hint: "Intelligent pack-leading velociraptor trained by Owen Grady", traitVerification: "Genetically recreated prehistoric velociraptor dinosaur" },
      { name: "Captain Caveman", origin: "Hanna-Barbera", wikiSlug: "Captain_Caveman_and_the_Teen_Angels", hint: "Hairy club-wielding prehistoric superhero thawed from ice", traitVerification: "Prehistoric caveman hero from the Stone Age" },
      { name: "Scrat", origin: "Ice Age", wikiSlug: "Scrat", hint: "Saber-toothed squirrel forever chasing one elusive acorn", traitVerification: "Prehistoric Ice Age saber-toothed squirrel" }
    ]
  },
  {
    id: "aquatic-underwater",
    commonalityIds: [62],
    keywords: ["aquatic or spend their entire lives underwater"],
    trait: "Both characters are aquatic or spend their entire lives underwater.",
    name: "All characters are aquatic or live underwater",
    characters: [
      { name: "SpongeBob SquarePants", origin: "Nickelodeon", wikiSlug: "SpongeBob_SquarePants_(character)", hint: "Optimistic sea sponge living in a pineapple under the sea", traitVerification: "Lives permanently on the ocean floor in Bikini Bottom" },
      { name: "Ariel", origin: "The Little Mermaid / Disney", wikiSlug: "Ariel_(The_Little_Mermaid)", hint: "Red-haired mermaid collecting human dinglehoppers", traitVerification: "Mermaid princess born and raised in the underwater kingdom of Atlantica" },
      { name: "Nemo", origin: "Finding Nemo / Pixar", wikiSlug: "Finding_Nemo", hint: "Young clownfish with one smaller lucky fin", traitVerification: "Aquatic reef clownfish living in the ocean" },
      { name: "Dory", origin: "Finding Nemo / Pixar", wikiSlug: "Finding_Nemo", hint: "Cheerful blue tang suffering from short-term memory loss", traitVerification: "Ocean-dwelling regal blue tang fish" },
      { name: "Aquaman (Arthur Curry)", origin: "DC Comics", wikiSlug: "Aquaman", hint: "Trident-wielding King of Atlantis communicating with sea life", traitVerification: "Amphibious Atlantean monarch who breathes underwater" },
      { name: "Patrick Star", origin: "SpongeBob SquarePants", wikiSlug: "Patrick_Star", hint: "Pink starfish best friend sleeping beneath a rock", traitVerification: "Underwater sea star resident of Bikini Bottom" },
      { name: "Ursula", origin: "The Little Mermaid / Disney", wikiSlug: "Ursula_(The_Little_Mermaid)", hint: "Tentacled sea witch collecting poor unfortunate souls", traitVerification: "Aquatic octopus-bodied cecaelia living in an underwater lair" },
      { name: "Squidward Tentacles", origin: "SpongeBob SquarePants", wikiSlug: "Squidward_Tentacles", hint: "Grumpy clarinet-playing cashier living in an Easter Island head", traitVerification: "Underwater cephalopod resident of Bikini Bottom" },
      { name: "Sebastian", origin: "The Little Mermaid / Disney", wikiSlug: "Sebastian_(The_Little_Mermaid)", hint: 'Jamaican-accented crab singing "Under the Sea"', traitVerification: "Royal court composer crab of underwater Atlantica" },
      { name: "Flounder", origin: "The Little Mermaid / Disney", wikiSlug: "The_Little_Mermaid_(1989_film)", hint: "Nervous yellow-and-blue tropical fish best friend", traitVerification: "Aquatic reef fish living under the sea" },
      { name: "King Triton", origin: "The Little Mermaid / Disney", wikiSlug: "The_Little_Mermaid_(1989_film)", hint: "Bearded merman monarch wielding a golden trident", traitVerification: "Aquatic ruler of the underwater realm of Atlantica" },
      { name: "Ponyo", origin: "Studio Ghibli", wikiSlug: "Ponyo", hint: "Magical red goldfish princess who loves ham", traitVerification: "Sea-born magical goldfish daughter of the ocean" }
    ]
  },
  {
    id: "purely-evil-villains",
    commonalityIds: [68],
    keywords: ["purely irredeemable, cartoonishly evil main villains"],
    trait: "Both characters are purely irredeemable, cartoonishly evil main villains.",
    name: "All characters are purely irredeemable, iconic main villains",
    characters: [
      { name: "The Joker", origin: "DC Comics / Batman", wikiSlug: "Joker_(character)", hint: "Clown Prince of Crime thriving on pure chaos", traitVerification: "Irredeemable arch-nemesis of Batman reveling in anarchy" },
      { name: "Lord Voldemort", origin: "Harry Potter", wikiSlug: "Lord_Voldemort", hint: "He-Who-Must-Not-Be-Named obsessed with dark immortality", traitVerification: "Completely remorseless dark wizard driven by pure malice" },
      { name: "Scar", origin: "The Lion King", wikiSlug: "Scar_(The_Lion_King)", hint: 'Jealous lion whispering "Long live the king"', traitVerification: "Scheming fratricidal villain without a shred of remorse" },
      { name: "Emperor Palpatine", origin: "Star Wars", wikiSlug: "Palpatine", hint: "Cackling Sith Lord shooting Force lightning", traitVerification: "Pure evil galactic mastermind manipulating wars for absolute power" },
      { name: "Cruella de Vil", origin: "101 Dalmatians", wikiSlug: "Cruella_de_Vil", hint: "Black-and-white-haired fashionista hunting spotted puppies", traitVerification: "Cartoonishly villainous heiress plotting a coat made of puppies" },
      { name: "Jafar", origin: "Aladdin / Disney", wikiSlug: "Jafar_(Aladdin)", hint: "Hypnotizing royal vizier carrying a cobra staff", traitVerification: "Power-hungry villain who tries to enslave Agrabah as an all-powerful genie" },
      { name: "Ursula", origin: "The Little Mermaid", wikiSlug: "Ursula_(The_Little_Mermaid)", hint: "Sea witch trapping merfolk in her polyp garden", traitVerification: "Gleefully wicked schemer seeking to usurp King Triton's throne" },
      { name: "Maleficent", origin: "Sleeping Beauty (1959)", wikiSlug: "Maleficent", hint: "Mistress of All Evil cursing a baby princess over a party snub", traitVerification: "Self-proclaimed Mistress of All Evil transforming into a dragon" },
      { name: "Skeletor", origin: "Masters of the Universe", wikiSlug: "Skeletor", hint: "Cackling skull-faced sorcerer plotting to seize Castle Grayskull", traitVerification: "Archetypal cartoonishly evil Saturday-morning overlord" },
      { name: "Bowser", origin: "Nintendo / Super Mario", wikiSlug: "Bowser", hint: "Fire-breathing spiked turtle king kidnapping royalty", traitVerification: "Classic cackling Koopa King arch-nemesis of Mario" },
      { name: "Sauron", origin: "The Lord of the Rings", wikiSlug: "Sauron", hint: "Flaming Eye atop Barad-d\xFBr seeking the One Ring", traitVerification: "Pure embodiment of dark tyranny in Middle-earth" },
      { name: "Sheldon J. Plankton", origin: "SpongeBob SquarePants", wikiSlug: "Plankton_and_Karen", hint: "Microscopic Chum Bucket owner plotting to steal a burger recipe", traitVerification: "Cartoonishly evil tiny mastermind obsessed with world domination" }
    ]
  },
  {
    id: "ghosts-spirits",
    commonalityIds: [78],
    keywords: ["ghosts, spirits, or undead apparitions"],
    trait: "Both characters are ghosts, spirits, or undead apparitions.",
    name: "All characters are ghosts, spirits, or undead apparitions",
    characters: [
      { name: "Casper the Friendly Ghost", origin: "Harvey Comics", wikiSlug: "Casper_the_Friendly_Ghost", hint: "Polite translucent little spirit who just wants friends", traitVerification: "Classic friendly white cartoon ghost" },
      { name: "Beetlejuice", origin: "Beetlejuice", wikiSlug: "Beetlejuice", hint: "Striped-suit bio-exorcist summoned by saying his name three times", traitVerification: "Raunchy, chaotic undead poltergeist" },
      { name: "Slimer", origin: "Ghostbusters", wikiSlug: "Slimer", hint: "Gluttonous green floating blob haunting the Sedgewick Hotel", traitVerification: "Focused non-terminal repeating phantasm made of ectoplasm" },
      { name: "Danny Phantom", origin: "Nickelodeon", wikiSlug: "Danny_Phantom", hint: "Half-ghost teenager fighting spectral foes in Amity Park", traitVerification: "Transforms into a flying, intangible ghost hero" },
      { name: "Nearly Headless Nick", origin: "Harry Potter", wikiSlug: "Nearly_Headless_Nick", hint: "Gryffindor House ghost denied entry to the Headless Hunt", traitVerification: "Resident spirit of Sir Nicholas de Mimsy-Porpington at Hogwarts" },
      { name: "Moaning Myrtle", origin: "Harry Potter", wikiSlug: "Moaning_Myrtle", hint: "Weeping spectral student haunting a Hogwarts bathroom", traitVerification: "Ghost of a Hogwarts student killed by the Basilisk" },
      { name: "Blinky", origin: "Pac-Man", wikiSlug: "Pac-Man", hint: "Red arcade phantom chasing a yellow dot-eater through mazes", traitVerification: "Iconic red ghost antagonist of Pac-Man" },
      { name: "King Boo", origin: "Nintendo / Luigi's Mansion", wikiSlug: "King_Boo", hint: "Crowned white phantom terrorizing Luigi", traitVerification: "Ruler of the Boos, an undead spectral ghost king" },
      { name: "The Flying Dutchman", origin: "SpongeBob SquarePants", wikiSlug: "SpongeBob_SquarePants", hint: "Glowing green ghostly pirate haunting Bikini Bottom", traitVerification: "Undead spectral pirate spirit sailing a ghost ship" },
      { name: "Jacob Marley", origin: "A Christmas Carol", wikiSlug: "Jacob_Marley", hint: "Chain-rattling former business partner warning Ebenezer Scrooge", traitVerification: "Classic literary ghost haunting Scrooge on Christmas Eve" },
      { name: "Brook", origin: "One Piece", wikiSlug: "Brook_(One_Piece)", hint: "Afro-wearing skeleton musician of the Straw Hat Pirates", traitVerification: "Undead skeleton whose soul returned to his body via the Revive-Revive Fruit" },
      { name: "Sam Wheat", origin: "Ghost (1990)", wikiSlug: "Ghost_(1990_film)", hint: "Murdered banker reaching out to Molly through a psychic", traitVerification: "Spends most of the film as a spirit wandering New York" }
    ]
  },
  {
    id: "emotional-androids",
    commonalityIds: [84],
    keywords: ["androids or gynoids who developed genuine human emotions"],
    trait: "Both characters are androids or gynoids who developed genuine human emotions.",
    name: "All characters are robots or androids with genuine human emotions",
    characters: [
      { name: "WALL-E", origin: "Pixar", wikiSlug: "WALL-E_(character)", hint: "Trash-compacting robot who falls in love and watches Hello, Dolly!", traitVerification: "Developed curiosity, loneliness, and deep romantic love over 700 years" },
      { name: "Lieutenant Commander Data", origin: "Star Trek: The Next Generation", wikiSlug: "Data_(Star_Trek)", hint: "Pale-skinned Enterprise officer striving to become human", traitVerification: "Sentient android who explores friendship, humor, and an emotion chip" },
      { name: "Baymax", origin: "Big Hero 6 / Disney", wikiSlug: "Baymax", hint: 'Inflatable white healthcare companion saying "Ba-la-la-la"', traitVerification: "Caring robot whose empathy and devotion to Hiro transcend programming" },
      { name: "The Iron Giant", origin: "The Iron Giant", wikiSlug: "The_Iron_Giant", hint: '50-foot metal alien choosing to be "Superman"', traitVerification: "Weaponized giant robot who learns compassion, grief, and self-sacrifice" },
      { name: "Vision", origin: "Marvel", wikiSlug: "Vision_(Marvel_Comics)", hint: "Synthezoid Avenger who falls in love with Wanda Maximoff", traitVerification: "Artificial synthezoid experiencing genuine love, sorrow, and humanity" },
      { name: "R2-D2", origin: "Star Wars", wikiSlug: "R2-D2", hint: "Feisty blue-and-white astromech droid full of sass and courage", traitVerification: "Expresses fierce loyalty, mischief, fear, and affection across the saga" },
      { name: "C-3PO", origin: "Star Wars", wikiSlug: "C-3PO", hint: "Golden protocol droid fluent in over six million forms of communication", traitVerification: "Perpetually anxious, fussy, and deeply loyal to his friends" },
      { name: "Bender", origin: "Futurama", wikiSlug: "Bender_(Futurama)", hint: "Cigar-smoking bending unit with a shiny metal posterior", traitVerification: "Feels pride, jealousy, ego, and genuine affection for Fry" },
      { name: "EVE", origin: "WALL-E / Pixar", wikiSlug: "WALL-E", hint: "Sleek white floating probe searching Earth for plant life", traitVerification: "Evolves from directive-focused robot to passionately loving WALL-E" },
      { name: "Astro Boy", origin: "Osamu Tezuka", wikiSlug: "Astro_Boy", hint: "Jet-booted boy robot built to replace a scientist's lost son", traitVerification: "Android boy possessing a full range of human compassion and feelings" },
      { name: "Rosie the Robot", origin: "The Jetsons", wikiSlug: "The_Jetsons", hint: "Frilly-aproned robotic maid rolling around Orbit City", traitVerification: "Warm, fiercely protective, and emotionally loving member of the Jetson family" },
      { name: "Optimus Prime", origin: "Transformers", wikiSlug: "Optimus_Prime", hint: 'Noble Autobot leader declaring "Freedom is the right of all sentient beings"', traitVerification: "Sentient mechanical being driven by deep empathy, honor, and grief" }
    ]
  },
  {
    id: "vampires",
    commonalityIds: [89],
    keywords: ["vampires, dhampirs, or blood-drinking"],
    trait: "Both characters are vampires, dhampirs, or blood-drinking supernatural entities.",
    name: "All characters are vampires or blood-drinking supernatural entities",
    characters: [
      { name: "Count Dracula", origin: "Bram Stoker", wikiSlug: "Count_Dracula", hint: "Transylvanian aristocrat sleeping in a coffin", traitVerification: "The quintessential immortal blood-drinking vampire" },
      { name: "Edward Cullen", origin: "Twilight", wikiSlug: "Edward_Cullen", hint: "Mind-reading Forks high schooler who sparkles in sunlight", traitVerification: 'Century-old "vegetarian" vampire surviving on animal blood' },
      { name: "Blade", origin: "Marvel", wikiSlug: "Blade_(character)", hint: "Sunglasses-wearing Daywalker hunting the undead with a katana", traitVerification: "Half-human, half-vampire dhampir with vampiric strength and thirst" },
      { name: "Count von Count", origin: "Sesame Street", wikiSlug: "Count_von_Count", hint: 'Purple cape-wearing Muppet obsessed with numbers: "Ah! Ah! Ah!"', traitVerification: "Friendly vampire Muppet parodying Bela Lugosi's Dracula" },
      { name: "Spike", origin: "Buffy the Vampire Slayer", wikiSlug: "Spike_(Buffy_the_Vampire_Slayer)", hint: "Bleach-blonde British punk rock vampire in a leather duster", traitVerification: "Centuries-old vampire who later fights to win back his soul" },
      { name: "Marceline the Vampire Queen", origin: "Adventure Time", wikiSlug: "Marceline_the_Vampire_Queen", hint: "Bass-axe-playing rockstar who drains the color red", traitVerification: "Thousand-year-old Vampire Queen of the Land of Ooo" },
      { name: "Lestat de Lioncourt", origin: "Interview with the Vampire", wikiSlug: "Lestat_de_Lioncourt", hint: "Flamboyant French immortal known as the Brat Prince", traitVerification: "Charismatic blood-drinking vampire of Anne Rice's Chronicles" },
      { name: "Count Orlok (Nosferatu)", origin: "Nosferatu (1922)", wikiSlug: "Count_Orlok", hint: "Gaunt, bald, rat-fanged shadow creeping up the stairs", traitVerification: "Iconic silent-film vampire predator" },
      { name: "Alucard", origin: "Castlevania", wikiSlug: "Alucard_(Castlevania)", hint: "Son of Dracula whose name is his father's spelled backward", traitVerification: "Powerful dhampir born of Dracula and a human mother" },
      { name: "Nandor the Relentless", origin: "What We Do in the Shadows", wikiSlug: "What_We_Do_in_the_Shadows_(TV_series)", hint: "Former Ottoman warrior sharing a Staten Island townhouse", traitVerification: "750-year-old vampire living with undead roommates" },
      { name: "Mavis Dracula", origin: "Hotel Transylvania", wikiSlug: "Hotel_Transylvania", hint: "118-year-old goth daughter who transforms into a bat", traitVerification: "Vampire daughter of Count Dracula" },
      { name: "Angel", origin: "Buffy the Vampire Slayer / Angel", wikiSlug: "Angel_(Buffy_the_Vampire_Slayer)", hint: "Brooding ensouled detective walking the nights of Los Angeles", traitVerification: "240-year-old vampire cursed with a human soul" }
    ]
  },
  {
    id: "aliens-on-earth",
    commonalityIds: [90],
    keywords: ["alien refugees living undercover on contemporary earth"],
    trait: "Both characters are alien refugees living undercover on contemporary Earth.",
    name: "All characters are aliens living on Earth",
    characters: [
      { name: "Superman (Clark Kent)", origin: "DC Comics", wikiSlug: "Superman", hint: "Last Son of Krypton raised on a Kansas farm", traitVerification: "Kryptonian refugee living undercover as a Daily Planet reporter" },
      { name: "E.T. the Extra-Terrestrial", origin: "E.T. (1982)", wikiSlug: "E.T._the_Extra-Terrestrial_(character)", hint: "Glowing-fingered botanist hiding in Elliott's closet", traitVerification: "Stranded alien hiding in a California suburb trying to phone home" },
      { name: "Stitch (Experiment 626)", origin: "Lilo & Stitch", wikiSlug: "Stitch_(Lilo_%26_Stitch)", hint: "Destructive blue fugitive posing as a strange Hawaiian dog", traitVerification: "Escaped alien living undercover as Lilo's pet dog in Hawaii" },
      { name: "Roger Smith", origin: "American Dad!", wikiSlug: "Roger_(American_Dad!)", hint: "Sarcastic attic-dwelling alien with hundreds of wig disguises", traitVerification: "Area 51 escapee living undercover in suburban Langley Falls" },
      { name: "ALF (Gordon Shumway)", origin: "ALF", wikiSlug: "ALF_(character)", hint: "Furry Melmacian hiding in the Tanner family garage", traitVerification: "Alien refugee from destroyed Melmac hiding in suburban Los Angeles" },
      { name: "Mork", origin: "Mork & Mindy", wikiSlug: "Mork_%26_Mindy", hint: 'Rainbow-suspendered visitor from Ork greeting Earth with "Nanu-Nanu"', traitVerification: "Orkan alien living undercover in Boulder, Colorado" },
      { name: "Invader Zim", origin: "Invader Zim", wikiSlug: "Invader_Zim", hint: "Loud green Irken wearing contact lenses and a bad wig", traitVerification: "Alien posing as a human elementary school student on Earth" },
      { name: "Goku", origin: "Dragon Ball", wikiSlug: "Goku", hint: "Spiky-haired martial artist sent in a space pod as a baby", traitVerification: "Saiyan survivor raised on Earth after Planet Vegeta's destruction" },
      { name: "Megamind", origin: "DreamWorks", wikiSlug: "Megamind", hint: "Blue-skinned alien pod-baby who landed in Metro City prison", traitVerification: "Alien refugee whose home planet was swallowed by a black hole" },
      { name: "Martian Manhunter (J'onn J'onzz)", origin: "DC Comics", wikiSlug: "Martian_Manhunter", hint: "Choco-loving green telepath who shapeshifts into a detective", traitVerification: "Last Green Martian living undercover on Earth in human guise" },
      { name: "Venom (Symbiote)", origin: "Marvel", wikiSlug: "Venom_(character)", hint: "Jet-black extraterrestrial organism bonded to Eddie Brock", traitVerification: "Alien symbiote hiding out on Earth with a human host" },
      { name: "The Doctor", origin: "Doctor Who", wikiSlug: "The_Doctor_(Doctor_Who)", hint: "Eccentric Time Lord repeatedly taking up residence in Britain", traitVerification: "Gallifreyan refugee frequently blending in among humans on modern Earth" }
    ]
  },
  {
    id: "secret-identities",
    commonalityIds: [169],
    keywords: ["secret identity or double life"],
    trait: "Both characters possess a secret identity or double life.",
    name: "All characters possess a secret identity or double life",
    characters: [
      { name: "Spider-Man (Peter Parker)", origin: "Marvel", wikiSlug: "Spider-Man", hint: "Struggling Queens student swinging between skyscrapers by night", traitVerification: "Fiercely guards his Peter Parker identity from enemies and loved ones" },
      { name: "Batman (Bruce Wayne)", origin: "DC Comics", wikiSlug: "Batman", hint: "Playboy billionaire philanthropist hiding a nocturnal crusade", traitVerification: "Lives a classic double life as Bruce Wayne and Gotham's Dark Knight" },
      { name: "Superman (Clark Kent)", origin: "DC Comics", wikiSlug: "Superman", hint: "Mild-mannered journalist slipping into phone booths", traitVerification: "Uses eyeglasses and posture to conceal his superhero identity" },
      { name: "Hannah Montana (Miley Stewart)", origin: "Disney Channel", wikiSlug: "Hannah_Montana_(character)", hint: "Blonde wig-wearing pop superstar attending regular high school", traitVerification: 'Lives "the best of both worlds" with a secret pop-star persona' },
      { name: "Perry the Platypus", origin: "Phineas and Ferb", wikiSlug: "Perry_the_Platypus", hint: "Mindless teal house pet who puts on a brown fedora", traitVerification: "Leads a secret double life as Agent P fighting Dr. Doofenshmirtz" },
      { name: "Zorro (Don Diego de la Vega)", origin: "Johnston McCulley", wikiSlug: "Zorro", hint: "Foppish nobleman who becomes a daring masked swordsman", traitVerification: "Pioneered the foppish-aristocrat / masked-hero secret identity trope" },
      { name: "Sailor Moon (Usagi Tsukino)", origin: "Sailor Moon", wikiSlug: "Sailor_Moon_(character)", hint: "Clumsy middle-schooler transforming with a magic brooch", traitVerification: "Balances ordinary schoolgirl life with secretly defending Tokyo" },
      { name: "Daredevil (Matt Murdock)", origin: "Marvel", wikiSlug: "Daredevil_(Marvel_Comics_character)", hint: "Blind defense attorney by day, costumed vigilante by night", traitVerification: "Protects Hell's Kitchen under a secret red-horned mask" },
      { name: "The Flash (Barry Allen)", origin: "DC Comics", wikiSlug: "Flash_(Barry_Allen)", hint: "Tardy forensic chemist who is the fastest man alive", traitVerification: "Hides his identity as Central City's scarlet speedster" },
      { name: "Walter White (Heisenberg)", origin: "Breaking Bad", wikiSlug: "Walter_White_(Breaking_Bad)", hint: "Suburban high school teacher secretly running a drug empire", traitVerification: "Leads a tense double life concealing his Heisenberg persona from his family" },
      { name: "Danny Phantom (Danny Fenton)", origin: "Nickelodeon", wikiSlug: "Danny_Phantom", hint: "Son of ghost-hunters who secretly transforms into a ghost hero", traitVerification: "Hides his spectral alter ego from his parents and classmates" },
      { name: "Wonder Woman (Diana Prince)", origin: "DC Comics", wikiSlug: "Wonder_Woman", hint: "Museum curator who is secretly an Amazonian warrior princess", traitVerification: "Operates under the civilian alias Diana Prince" }
    ]
  },
  {
    id: "signature-laugh",
    commonalityIds: [131],
    keywords: ["signature laugh that signals their entrance"],
    trait: "Both characters have a signature laugh that signals their entrance into a scene.",
    name: "All characters have a famous signature laugh",
    characters: [
      { name: "The Joker", origin: "DC Comics", wikiSlug: "Joker_(character)", hint: "Green-haired Gotham villain leaving smiling calling cards", traitVerification: "Instantly recognized by his chilling, maniacal cackle" },
      { name: "SpongeBob SquarePants", origin: "Nickelodeon", wikiSlug: "SpongeBob_SquarePants_(character)", hint: "Bikini Bottom fry cook irritating Squidward", traitVerification: 'Iconic high-pitched dolphin-like "bahahaha!" laugh' },
      { name: "Woody Woodpecker", origin: "Walter Lantz", wikiSlug: "Woody_Woodpecker", hint: "Red-headed mischievous cartoon bird", traitVerification: 'Famous worldwide for his rapid-fire "ha-ha-ha-HA-ha!" laugh' },
      { name: "Santa Claus", origin: "Folklore / Pop Culture", wikiSlug: "Santa_Claus", hint: "Jolly gift-bringer descending chimneys in a red suit", traitVerification: 'Universally announced by his booming "Ho, ho, ho!" laugh' },
      { name: "Count von Count", origin: "Sesame Street", wikiSlug: "Count_von_Count", hint: "Number-loving Muppet followed by claps of thunder", traitVerification: 'Punctuates every count with his signature "Ah! Ah! Ah!" laugh' },
      { name: "Goofy", origin: "Disney", wikiSlug: "Goofy", hint: "Tall floppy-eared Disney cartoon dog", traitVerification: 'Unmistakable goofy "A-hyuck!" laugh' },
      { name: "Scooby-Doo", origin: "Scooby-Doo", wikiSlug: "Scooby-Doo_(character)", hint: "Snack-loving Great Dane solving mysteries", traitVerification: 'Classic raspy "Ree-hee-hee-hee!" snicker' },
      { name: "Peter Griffin", origin: "Family Guy", wikiSlug: "Peter_Griffin", hint: "Quahog dad wearing white shirt and green pants", traitVerification: 'Famous nasal, staccato "Nyehehehehe!" laugh' },
      { name: "Krusty the Clown", origin: "The Simpsons", wikiSlug: "Krusty_the_Clown", hint: "Chain-smoking Springfield TV clown", traitVerification: 'Signature gravelly "Hey-hey, kids! Huh-huh-huh!" laugh' },
      { name: "Nelson Muntz", origin: "The Simpsons", wikiSlug: "Nelson_Muntz", hint: "Springfield Elementary bully pointing a finger", traitVerification: 'Famous two-syllable mocking "Ha-ha!" laugh' },
      { name: "Popeye the Sailor", origin: "E. C. Segar", wikiSlug: "Popeye", hint: "Pipe-clenching sailor eating spinach", traitVerification: 'Trademark muttering "Ah-ga-ga-ga-ga!" chuckle' },
      { name: "Jabba the Hutt", origin: "Star Wars", wikiSlug: "Jabba_the_Hutt", hint: "Slug-like Tatooine crime lord reclining on a dais", traitVerification: 'Deep, booming guttural "Ho ho ho ho!" crime-boss laugh' }
    ]
  },
  {
    id: "toys-brought-to-life",
    commonalityIds: [121],
    keywords: ["originally statues, toys, or wooden figures brought to life"],
    trait: "Both characters were originally statues, toys, or wooden figures brought to life by magic.",
    name: "All characters are toys, puppets, or figures brought to life",
    characters: [
      { name: "Pinocchio", origin: "Carlo Collodi / Disney", wikiSlug: "Pinocchio", hint: "Carved marionette dreaming of becoming a real boy", traitVerification: "Wooden puppet brought to life by the Blue Fairy" },
      { name: "Sheriff Woody", origin: "Toy Story / Pixar", wikiSlug: "Sheriff_Woody", hint: "Pull-string cowboy loyal to Andy", traitVerification: "Living cloth-and-plastic cowboy doll who comes alive when humans leave" },
      { name: "Buzz Lightyear", origin: "Toy Story / Pixar", wikiSlug: "Buzz_Lightyear", hint: "Action figure believing he is a real Space Ranger", traitVerification: "Living plastic Space Ranger toy in Andy's bedroom" },
      { name: "Winnie the Pooh", origin: "A. A. Milne / Disney", wikiSlug: "Winnie-the-Pooh", hint: "Stuffed bear living in the Hundred Acre Wood", traitVerification: "Christopher Robin's stuffed teddy bear brought to life in stories" },
      { name: "Chucky", origin: "Child's Play", wikiSlug: "Chucky_(character)", hint: "Red-haired Good Guy doll wielding a kitchen knife", traitVerification: "Plastic doll animated by a voodoo soul-transfer ritual" },
      { name: "Barbie", origin: "Barbie (2023) / Mattel", wikiSlug: "Barbie", hint: "Fashion icon traveling from Barbieland to the Real World", traitVerification: "Living fashion doll brought into consciousness" },
      { name: "Frosty the Snowman", origin: "Holiday Folklore", wikiSlug: "Frosty_the_Snowman", hint: "Jolly soul with a corncob pipe and button nose", traitVerification: "Snow figure brought to life by an old silk magic hat" },
      { name: "Ted", origin: "Ted (2012)", wikiSlug: "Ted_(film)", hint: "Foul-mouthed Boston teddy bear who grew up with John", traitVerification: "Stuffed bear magically brought to life by a childhood wish" },
      { name: "The Velveteen Rabbit", origin: "Margery Williams", wikiSlug: "The_Velveteen_Rabbit", hint: "Sawdust-stuffed bunny loved so much he becomes real", traitVerification: "Nursery toy magically turned real by the Nursery Magic Fairy" },
      { name: "The Nutcracker", origin: "E. T. A. Hoffmann / Tchaikovsky", wikiSlug: "The_Nutcracker", hint: "Wooden soldier battling the Mouse King on Christmas Eve", traitVerification: "Carved wooden Christmas nutcracker magically brought to life" },
      { name: "Jessie", origin: "Toy Story 2 / Pixar", wikiSlug: "Jessie_(Toy_Story)", hint: "Yodeling cowgirl doll with red braided yarn hair", traitVerification: "Living cowgirl doll from Woody's Roundup" },
      { name: "Gingerbread Man (Gingy)", origin: "Shrek / Folklore", wikiSlug: "Gingerbread_Man", hint: 'Frosted cookie figure yelling "Not the gumdrop buttons!"', traitVerification: "Baked figure magically brought to life" }
    ]
  },
  {
    id: "comic-relief-sidekicks",
    commonalityIds: [107],
    keywords: ["comic relief sidekicks"],
    trait: "Both characters are comic relief sidekicks who accidentally resolve the main conflict.",
    name: "All characters are beloved comic-relief sidekicks",
    characters: [
      { name: "Donkey", origin: "Shrek / DreamWorks", wikiSlug: "Donkey_(Shrek)", hint: "Chattering equine who charms a fire-breathing dragon", traitVerification: "Talkative comic sidekick whose romance with Dragon saves the day" },
      { name: "Olaf", origin: "Frozen / Disney", wikiSlug: "Olaf_(Frozen)", hint: "Summer-loving snowman who likes warm hugs", traitVerification: "Comic-relief snowman who teaches Anna what true love means" },
      { name: "Timon", origin: "The Lion King", wikiSlug: "Timon_and_Pumbaa", hint: 'Fast-talking meerkat preaching "Hakuna Matata"', traitVerification: "Wisecracking sidekick who distracts the hyenas in hula attire" },
      { name: "Pumbaa", origin: "The Lion King", wikiSlug: "Timon_and_Pumbaa", hint: "Big-hearted warthog who hates being called a pig", traitVerification: "Comic sidekick who charges through the hyena ranks at Pride Rock" },
      { name: "Mushu", origin: "Mulan / Disney", wikiSlug: "Mushu", hint: "Travel-sized red dragon voiced by Eddie Murphy", traitVerification: "Comedic guardian spirit who lights the firework that defeats Shan Yu" },
      { name: "C-3PO", origin: "Star Wars", wikiSlug: "C-3PO", hint: "Fussy golden droid constantly quoting the odds", traitVerification: "Comic-relief droid mistaken for a god by the Ewoks, winning their alliance" },
      { name: "Kronk", origin: "The Emperor's New Groove", wikiSlug: "Kronk_(The_Emperor%27s_New_Groove)", hint: "Spinach-puff-baking henchman who talks to squirrels", traitVerification: "Goofy sidekick who accidentally helps Kuzco and turns on Yzma" },
      { name: "Dory", origin: "Finding Nemo / Pixar", wikiSlug: "Finding_Nemo", hint: "Forgetful blue tang who can somehow read Sydney addresses", traitVerification: "Comedic companion whose optimism guides Marlin across the ocean" },
      { name: "Mater", origin: "Cars / Pixar", wikiSlug: "Mater_(Cars)", hint: "Rusty tow truck who drives backward in Radiator Springs", traitVerification: "Goofy best friend who accidentally becomes a secret agent hero" },
      { name: "Ron Weasley", origin: "Harry Potter", wikiSlug: "Ron_Weasley", hint: "Red-haired wizard afraid of spiders and brilliant at chess", traitVerification: "Loyal comic-relief best friend whose sacrifices win crucial battles" },
      { name: "Patrick Star", origin: "SpongeBob SquarePants", wikiSlug: "Patrick_Star", hint: 'Pink starfish asking "Is mayonnaise an instrument?"', traitVerification: "Dim-witted comedic sidekick who stumbles into helping SpongeBob" },
      { name: "Jar Jar Binks", origin: "Star Wars", wikiSlug: "Jar_Jar_Binks", hint: 'Clumsy Gungan from Naboo saying "Meesa"', traitVerification: "Slapstick sidekick who accidentally destroys battle droids and unites Naboo" }
    ]
  },
  {
    id: "famous-catchphrase",
    commonalityIds: [55],
    keywords: ["famous catchphrase"],
    trait: "Both characters are known for a famous catchphrase they repeat before finishing a battle.",
    name: "All characters are known for an iconic catchphrase",
    characters: [
      { name: "Buzz Lightyear", origin: "Toy Story", wikiSlug: "Buzz_Lightyear", hint: "Space Ranger spreading his plastic wings", traitVerification: 'Iconic catchphrase: "To infinity and beyond!"' },
      { name: "The Terminator (T-800)", origin: "The Terminator", wikiSlug: "The_Terminator_(character)", hint: "Sunglasses-wearing cyborg at the police desk", traitVerification: `Iconic catchphrase: "I'll be back" and "Hasta la vista, baby"` },
      { name: "Bugs Bunny", origin: "Looney Tunes", wikiSlug: "Bugs_Bunny", hint: "Clever rabbit leaning casually against a tree", traitVerification: `Iconic catchphrase: "What's up, doc?"` },
      { name: "James Bond", origin: "007 / Ian Fleming", wikiSlug: "James_Bond", hint: "Tuxedo-wearing British spy ordering a martini", traitVerification: 'Iconic catchphrase: "Bond, James Bond" and "Shaken, not stirred"' },
      { name: "Mario", origin: "Nintendo", wikiSlug: "Mario", hint: "Overalls-wearing hero of the Mushroom Kingdom", traitVerification: `Iconic catchphrase: "It's-a me, Mario!" and "Wahoo!"` },
      { name: "Goku", origin: "Dragon Ball", wikiSlug: "Goku", hint: "Spiky-haired Saiyan charging a blue energy blast", traitVerification: 'Iconic battle cry: "Kamehameha!"' },
      { name: "Captain America", origin: "Marvel", wikiSlug: "Captain_America", hint: "Shield-bearing leader rallying Earth's Mightiest Heroes", traitVerification: 'Iconic battle cry: "Avengers, assemble!" and "I can do this all day"' },
      { name: "Homer Simpson", origin: "The Simpsons", wikiSlug: "Homer_Simpson", hint: "Yellow-skinned dad slapping his forehead", traitVerification: `Iconic catchphrase: "D'oh!"` },
      { name: "Popeye the Sailor", origin: "E. C. Segar", wikiSlug: "Popeye", hint: "Squinting sailor popping open a can of spinach", traitVerification: 'Iconic catchphrase: "I yam what I yam"' },
      { name: "Scooby-Doo", origin: "Scooby-Doo", wikiSlug: "Scooby-Doo_(character)", hint: "Mystery-solving Great Dane celebrating a solved case", traitVerification: 'Iconic catchphrase: "Scooby-Dooby-Doo!" and "Ruh-roh!"' },
      { name: "Pikachu", origin: "Pokemon", wikiSlug: "Pikachu", hint: "Electric yellow mouse launching Thunderbolt", traitVerification: 'Iconic battle cry: "Pika, Pika!"' },
      { name: "Inigo Montoya", origin: "The Princess Bride", wikiSlug: "Inigo_Montoya", hint: "Vengeful master fencer confronting Count Rugen", traitVerification: 'Iconic battle line: "My name is Inigo Montoya. You killed my father. Prepare to die."' }
    ]
  },
  {
    id: "last-of-their-kind",
    commonalityIds: [17],
    keywords: ["last surviving member of their clan, race, or order"],
    trait: "Both characters are the last surviving member of their clan, race, or order.",
    name: "All characters are the last surviving member of their clan, race, or order",
    characters: [
      { name: "Aang", origin: "Avatar: The Last Airbender", wikiSlug: "Aang", hint: "Arrow-tattooed monk emerging after a 100-year slumber", traitVerification: "Literally the Last Airbender after the Fire Nation wiped out the Air Nomads" },
      { name: "Superman (Kal-El)", origin: "DC Comics", wikiSlug: "Superman", hint: "Infant rocketed from an exploding planet to Kansas", traitVerification: "Known famously as the Last Son of Krypton" },
      { name: "The Doctor", origin: "Doctor Who", wikiSlug: "The_Doctor_(Doctor_Who)", hint: "Time-traveling wanderer carrying the weight of Gallifrey", traitVerification: "Long stood as the last surviving Time Lord after the Time War" },
      { name: "WALL-E", origin: "Pixar", wikiSlug: "WALL-E_(character)", hint: "Rusty trash-compactor still working alone on an abandoned planet", traitVerification: "Last functioning Waste Allocation Load Lifter unit left on Earth" },
      { name: "Toothless", origin: "How to Train Your Dragon", wikiSlug: "Toothless", hint: "Sleek black dragon with a prosthetic tail fin", traitVerification: "Last known surviving Night Fury dragon in the world" },
      { name: "Yoda", origin: "Star Wars", wikiSlug: "Yoda", hint: "900-year-old Jedi Master in Dagobah exile", traitVerification: "Final surviving Grand Master of the fallen Jedi Order" },
      { name: "Martian Manhunter", origin: "DC Comics", wikiSlug: "Martian_Manhunter", hint: "Shapeshifting telepathic Justice League founder", traitVerification: "Last surviving Green Martian after a psychic plague wiped out Mars" },
      { name: "Sasuke Uchiha", origin: "Naruto", wikiSlug: "Sasuke_Uchiha", hint: "Brooding Leaf ninja bearing the Sharingan eyes", traitVerification: "Became the sole surviving Uchiha in Konoha after the clan massacre" },
      { name: "Rocket Raccoon", origin: "Marvel / Guardians of the Galaxy", wikiSlug: "Rocket_(Marvel_Comics)", hint: "Cybernetically engineered marksman piloting the Milano", traitVerification: `One-of-a-kind engineered being ("Ain't no thing like me, 'cept me")` },
      { name: "Stitch (Experiment 626)", origin: "Lilo & Stitch", wikiSlug: "Stitch_(Lilo_%26_Stitch)", hint: "Blue six-limbed alien experiment stranded in Hawaii", traitVerification: "Unique one-of-a-kind genetic creation with no species of his own" },
      { name: "The Lorax", origin: "Dr. Seuss", wikiSlug: "The_Lorax", hint: "Mustachioed orange guardian speaking for the Truffula trees", traitVerification: "Last guardian of the vanished Truffula forest" },
      { name: "Luke Skywalker", origin: "Star Wars", wikiSlug: "Luke_Skywalker", hint: "Farmboy from Tatooine trained on Dagobah", traitVerification: "Became the last of the Jedi after Yoda's passing" }
    ]
  },
  {
    id: "politicians",
    commonalityIds: [163],
    keywords: ["are politicians"],
    trait: "Both characters are politicians.",
    name: "All characters are politicians",
    characters: [
      { name: "Abraham Lincoln", origin: "American History", wikiSlug: "Abraham_Lincoln", hint: "16th U.S. President who delivered the Gettysburg Address", traitVerification: "Iconic American politician and President of the United States" },
      { name: "Leslie Knope", origin: "Parks and Recreation", wikiSlug: "Leslie_Knope", hint: "Waffle-loving Pawnee public servant with color-coded binders", traitVerification: "City councilwoman, Parks deputy director, and future governor" },
      { name: "Chancellor Palpatine", origin: "Star Wars", wikiSlug: "Palpatine", hint: "Naboo senator rising to Supreme Chancellor of the Republic", traitVerification: 'Galactic senator and elected Supreme Chancellor ("I am the Senate")' },
      { name: "Princess Leia Organa", origin: "Star Wars", wikiSlug: "Princess_Leia", hint: "Rebel leader and youngest Imperial Senator from Alderaan", traitVerification: "Served as Senator of Alderaan in the Imperial Senate" },
      { name: "Mayor Joe Quimby", origin: "The Simpsons", wikiSlug: "Mayor_Quimby", hint: "Sash-wearing Springfield leader with a Kennedy accent", traitVerification: "Perpetually re-elected Mayor of Springfield" },
      { name: "President Coriolanus Snow", origin: "The Hunger Games", wikiSlug: "President_Snow", hint: "White-rose-wearing ruler of Panem", traitVerification: "Autocratic President of Panem governing the Capitol and Districts" },
      { name: "Jed Bartlet", origin: "The West Wing", wikiSlug: "Josiah_Bartlet", hint: "Nobel-winning economist leading the White House", traitVerification: "Two-term President of the United States in The West Wing" },
      { name: "Selina Meyer", origin: "Veep", wikiSlug: "Selina_Meyer", hint: "Foul-mouthed Vice President desperate for the Oval Office", traitVerification: "U.S. Senator, Vice President, and President in Veep" },
      { name: "Frank Underwood", origin: "House of Cards", wikiSlug: "Frank_Underwood_(House_of_Cards)", hint: "Ruthless South Carolina congressman breaking the fourth wall", traitVerification: "House Majority Whip who schemes his way to the Presidency" },
      { name: "Julius Caesar", origin: "Ancient Rome / History", wikiSlug: "Julius_Caesar", hint: "Roman consul who crossed the Rubicon", traitVerification: "Roman statesman, senator, consul, and dictator" },
      { name: "Alexander Hamilton", origin: "American History / Musical", wikiSlug: "Alexander_Hamilton", hint: "Founding Father who wrote 51 Federalist Papers", traitVerification: "First U.S. Secretary of the Treasury and political architect" },
      { name: "Cleopatra", origin: "Ancient Egypt / History", wikiSlug: "Cleopatra", hint: "Diplomatic strategist ruling Ptolemaic Egypt", traitVerification: "Masterful political ruler and diplomat of ancient Egypt" }
    ]
  },
  {
    id: "city-protectors",
    commonalityIds: [165],
    keywords: ["motivated by protecting a specific city, domain, or home"],
    trait: "Both characters are motivated by protecting a specific city, domain, or home.",
    name: "All characters are motivated by protecting a specific city or home",
    characters: [
      { name: "Batman", origin: "DC Comics", wikiSlug: "Batman", hint: "Caped vigilante watching from gargoyles in the rain", traitVerification: "Sworn protector of Gotham City" },
      { name: "Spider-Man", origin: "Marvel", wikiSlug: "Spider-Man", hint: "Friendly neighborhood hero swinging between Manhattan towers", traitVerification: "Dedicated to protecting New York City and Queens" },
      { name: "Black Panther (T'Challa)", origin: "Marvel", wikiSlug: "Black_Panther_(character)", hint: "Vibranium-armored warrior king", traitVerification: "Devoted protector of the hidden African nation of Wakanda" },
      { name: "Shrek", origin: "DreamWorks", wikiSlug: "Shrek_(character)", hint: 'Grumpy ogre roaring "What are you doing in my swamp?!"', traitVerification: "Entire original quest begins to reclaim and protect his beloved swamp" },
      { name: "Superman", origin: "DC Comics", wikiSlug: "Superman", hint: "Red-caped guardian soaring above the Daily Planet globe", traitVerification: "Champion and tireless defender of Metropolis" },
      { name: "Moana", origin: "Moana / Disney", wikiSlug: "Moana_(character)", hint: "Wayfinder sailing past the reef to restore Te Fiti's heart", traitVerification: "Voyages across the ocean to save her dying island home of Motunui" },
      { name: "Daredevil", origin: "Marvel", wikiSlug: "Daredevil_(Marvel_Comics_character)", hint: "Man Without Fear patrolling rooftops at night", traitVerification: "Fiercely dedicated to protecting his neighborhood of Hell's Kitchen" },
      { name: "Simba", origin: "The Lion King", wikiSlug: "Simba", hint: "Lion king restoring life to a parched savanna", traitVerification: "Returns home to defend and restore the Pride Lands" },
      { name: "Aquaman", origin: "DC Comics", wikiSlug: "Aquaman", hint: "Golden-trident monarch commanding the seas", traitVerification: "Sworn defender of the underwater kingdom of Atlantis" },
      { name: "Elsa", origin: "Frozen / Disney", wikiSlug: "Elsa_(Frozen)", hint: "Snow Queen wielding ice magic", traitVerification: "Risks everything to safeguard her kingdom of Arendelle" },
      { name: "Robin Hood", origin: "English Folklore", wikiSlug: "Robin_Hood", hint: "Master archer wearing Lincoln green", traitVerification: "Defends Sherwood Forest and the poor of Nottingham from tyranny" },
      { name: "King Leonidas", origin: "300 / History", wikiSlug: "Leonidas_I", hint: 'Red-caped warrior shouting "This is Sparta!"', traitVerification: "Made a legendary stand at Thermopylae to protect Sparta and Greece" }
    ]
  },
  {
    id: "shapeshifters",
    commonalityIds: [86],
    keywords: ["shapeshifting mimics or doppelg\xE4ngers"],
    trait: "Both characters are shapeshifting mimics or doppelg\xE4ngers.",
    name: "All characters are shapeshifters or mimics",
    characters: [
      { name: "Mystique", origin: "Marvel / X-Men", wikiSlug: "Mystique_(comics)", hint: "Blue-skinned mutant who can duplicate anyone's voice and face", traitVerification: "Master shapeshifting mutant capable of impersonating any human" },
      { name: "Loki", origin: "Marvel / Norse Mythology", wikiSlug: "Loki", hint: "God of Mischief disguising himself as Odin or snakes", traitVerification: "Notorious shapeshifter and illusionist across myth and comics" },
      { name: "Ditto", origin: "Pokemon", wikiSlug: "Ditto_(Pok%C3%A9mon)", hint: "Smiling purple blob with tiny dot eyes", traitVerification: "Reconstitutes its cellular structure to transform into any opponent" },
      { name: "T-1000", origin: "Terminator 2: Judgment Day", wikiSlug: "T-1000", hint: "Liquid-metal assassin posing as a Los Angeles police officer", traitVerification: "Mimetic polyalloy android that copies anyone it touches" },
      { name: "Jake the Dog", origin: "Adventure Time", wikiSlug: "Jake_the_Dog", hint: "Stretchy yellow bulldog adventuring with Finn", traitVerification: "Stretches and morphs his body into cars, giants, and disguises" },
      { name: "Beast Boy", origin: "DC Comics / Teen Titans", wikiSlug: "Beast_Boy", hint: "Green-skinned teenager turning into tigers and dinosaurs", traitVerification: "Shapeshifts seamlessly into any animal species" },
      { name: "Genie", origin: "Aladdin / Disney", wikiSlug: "Genie_(Disney)", hint: "Blue spirit of the lamp rapidly impersonating celebrities", traitVerification: "Constantly shapeshifts into dozens of forms and disguises" },
      { name: "Maui", origin: "Moana / Polynesian Myth", wikiSlug: "Maui_(Moana)", hint: "Tattooed demigod wielding a giant magical fishhook", traitVerification: "Uses his magical fishhook to transform into hawks, sharks, and bugs" },
      { name: "Pennywise", origin: "Stephen King's It", wikiSlug: "It_(character)", hint: "Red-balloon-holding entity lurking in Derry's sewers", traitVerification: "Ancient shapeshifter taking the form of its victims' worst fears" },
      { name: "Odo", origin: "Star Trek: Deep Space Nine", wikiSlug: "Odo_(Star_Trek)", hint: "Station security chief who sleeps in a bucket as liquid", traitVerification: "Changeling shapeshifter able to mimic objects and creatures" },
      { name: "Clayface", origin: "DC Comics / Batman", wikiSlug: "Clayface", hint: "Tragic Gotham actor turned malleable mud monster", traitVerification: "Molds his clay body into perfect doppelg\xE4ngers of anyone" },
      { name: "Nymphadora Tonks", origin: "Harry Potter", wikiSlug: "Nymphadora_Tonks", hint: "Bubblegum-pink-haired Auror who dislikes her first name", traitVerification: "Born Metamorphmagus who changes her appearance at will" }
    ]
  },
  {
    id: "horns-wings-appendages",
    commonalityIds: [11],
    keywords: ["prominent horns, wings, or animal appendages"],
    trait: "Both characters have prominent horns, wings, or animal appendages.",
    name: "All characters have prominent horns, wings, or animal appendages",
    characters: [
      { name: "Maleficent", origin: "Sleeping Beauty / Disney", wikiSlug: "Maleficent", hint: "Dark fairy with sweeping black headdress and massive wings", traitVerification: "Defined by her twin curved horns and giant feathered wings" },
      { name: "Hellboy", origin: "Dark Horse Comics", wikiSlug: "Hellboy", hint: "Red-skinned paranormal investigator with a giant stone hand", traitVerification: "Born with prominent demonic horns (which he files down) and a long tail" },
      { name: "Tinker Bell", origin: "Peter Pan / Disney", wikiSlug: "Tinker_Bell", hint: "Fiery pixie leaving trails of golden fairy dust", traitVerification: "Has prominent shimmering translucent fairy wings" },
      { name: "Toothless", origin: "How to Train Your Dragon", wikiSlug: "Toothless", hint: "Playful black Night Fury dragon of Berk", traitVerification: "Large bat-like dragon wings, ear-fins, and a long tail" },
      { name: "Pikachu", origin: "Pokemon", wikiSlug: "Pikachu", hint: "Rosy-cheeked electric mascot of Pokemon", traitVerification: "Iconic black-tipped ears and lightning-bolt-shaped tail" },
      { name: "Bowser", origin: "Nintendo / Super Mario", wikiSlug: "Bowser", hint: "Spiked-shell monarch kidnapping Princess Peach", traitVerification: "Prominent curved horns, spiked shell, and heavy dragon tail" },
      { name: "Spyro the Dragon", origin: "Spyro", wikiSlug: "Spyro_(character)", hint: "Small purple dragon gliding across realms", traitVerification: "Curved golden horns, dragon wings, and a spade-tipped tail" },
      { name: "Goku", origin: "Dragon Ball", wikiSlug: "Goku", hint: "Saiyan martial artist who transforms under a full moon", traitVerification: "Born with a prehensile brown monkey tail" },
      { name: "Pegasus", origin: "Greek Mythology / Disney", wikiSlug: "Pegasus", hint: "Immortal white stallion born from clouds and myth", traitVerification: "Famous for his majestic feathered eagle wings" },
      { name: "Rocket Raccoon", origin: "Marvel / Guardians of the Galaxy", wikiSlug: "Rocket_(Marvel_Comics)", hint: "Trigger-happy pilot with a striped bushy tail", traitVerification: "Raccoon ears, snout, and prominent ringed tail" },
      { name: "Judy Hopps", origin: "Zootopia / Disney", wikiSlug: "Judy_Hopps", hint: "Determined rookie police officer from Bunnyburrow", traitVerification: "Long expressive rabbit ears and cotton puff tail" },
      { name: "Goliath", origin: "Gargoyles / Disney", wikiSlug: "Goliath_(Gargoyles)", hint: "Stone-by-day winged protector of Manhattan", traitVerification: "Massive purple bat-like wings and long gargoyle tail" }
    ]
  }
];
var VERIFIED_CATEGORIES = [
  ...BROAD_VERIFIED_CATEGORIES,
  ...BASE_VERIFIED_CATEGORIES.map((cat) => ({
    ...cat,
    breadth: cat.breadth ?? (LEGACY_BROAD_CATEGORY_IDS.has(cat.id) ? "broad" : "medium"),
    requiredMedia: cat.requiredMedia ?? (cat.id === "brand-mascots" ? ["real_world"] : void 0)
  }))
];

// src/data/mediaTypes.ts
var MEDIA_TYPE_OPTIONS = [
  { id: "movies", label: "Movies", shortLabel: "Movies", examples: "Star Wars, Harry Potter, LOTR" },
  { id: "tv", label: "TV Shows", shortLabel: "TV", examples: "Breaking Bad, The Office, Friends" },
  { id: "animation", label: "Animation", shortLabel: "Cartoons", examples: "Disney, Pixar, Simpsons, Scooby-Doo" },
  { id: "anime", label: "Anime", shortLabel: "Anime", examples: "Dragon Ball, One Piece, Naruto, Pokemon" },
  { id: "games", label: "Video Games", shortLabel: "Games", examples: "Mario, Zelda, Sonic, Halo" },
  { id: "comics", label: "Superheroes", shortLabel: "Superheroes", examples: "Marvel, DC, Watchmen, TMNT" },
  { id: "books", label: "Books & Myths", shortLabel: "Books", examples: "Sherlock, Roald Dahl, Mythology" },
  { id: "real_world", label: "Real World", shortLabel: "Real World", examples: "History, Celebs, Brand Mascots" }
];
var ALL_MEDIA_TYPES = MEDIA_TYPE_OPTIONS.map((m) => m.id);
var MEDIA_TYPE_LABELS = MEDIA_TYPE_OPTIONS.reduce(
  (acc, item) => {
    acc[item.id] = item.label;
    return acc;
  },
  {}
);
var ANIME_PATTERNS = [
  /\banime\b/i,
  /\bmanga\b/i,
  /\bdragon ball\b/i,
  /\bone piece\b/i,
  /\bnaruto\b/i,
  /\bpok[eé]mon\b/i,
  /\bfullmetal alchemist\b/i,
  /\bone[- ]punch man\b/i,
  /\bsailor moon\b/i,
  /\binuyasha\b/i,
  /\brumiko takahashi\b/i,
  /\bdeath note\b/i,
  /\battack on titan\b/i,
  /\bmy hero academia\b/i,
  /\bdemon slayer\b/i,
  /\bjujutsu kaisen\b/i,
  /\bbleach\b/i,
  /\bstudio ghibli\b/i,
  /\bspirited away\b/i,
  /\btotoro\b/i,
  /\bprincess mononoke\b/i,
  /\bhowl'?s moving castle\b/i,
  /\bneon genesis evangelion\b/i,
  /\bcowboy bebop\b/i,
  /\bjojo'?s bizarre\b/i,
  /\byu-gi-oh\b/i,
  /\bastro boy\b/i,
  /\bosamu tezuka\b/i,
  /\bhunter x hunter\b/i,
  /\bdr\.?\s*stone\b/i,
  /\bchainsaw man\b/i,
  /\bspy x family\b/i,
  /\btokyo ghoul\b/i,
  /\bfairy tail\b/i,
  /\bcode geass\b/i,
  /\bgundam\b/i,
  /\bakira\b/i,
  /\bhatsune miku\b/i,
  /\bvocaloid\b/i,
  /\bsword art online\b/i,
  /\bfrieren\b/i,
  /\bhellsing\b/i,
  /\bberserk\b/i,
  /\btrigun\b/i,
  /\bhello kitty\b/i,
  /\bsanrio\b/i
];
var GAMES_PATTERNS = [
  /\bvideo game/i,
  /\bnintendo\b/i,
  /\bsuper mario\b/i,
  /\blegend of zelda\b/i,
  /\bsega\b/i,
  /\bsonic\b/i,
  /\bcapcom\b/i,
  /\bmega man\b/i,
  /\bhalo\b/i,
  /\bgod of war\b/i,
  /\bfinal fantasy\b/i,
  /\bmetal gear\b/i,
  /\bmortal kombat\b/i,
  /\bthe last of us\b/i,
  /\bthe witcher\b/i,
  /\bpac-?man\b/i,
  /\bluigi'?s mansion\b/i,
  /\bcastlevania\b/i,
  /\bspyro\b/i,
  /\bcrash bandicoot\b/i,
  /\btomb raider\b/i,
  /\boverwatch\b/i,
  /\bminecraft\b/i,
  /\bfortnite\b/i,
  /\bpokemon\b/i,
  /\bkirby\b/i,
  /\bdonkey kong\b/i,
  /\bmetroid\b/i,
  /\bstreet fighter\b/i,
  /\btekken\b/i,
  /\bmass effect\b/i,
  /\bportal\b/i,
  /\bhalf-life\b/i,
  /\bdoom\b/i,
  /\bundertale\b/i,
  /\banimal crossing\b/i,
  /\bgrand theft auto\b/i,
  /\bred dead\b/i,
  /\bresident evil\b/i,
  /\bsilent hill\b/i,
  /\bpersona\b/i,
  /\bkingdom hearts\b/i,
  /\bskyrim\b/i,
  /\belder scrolls\b/i,
  /\bfallout\b/i,
  /\bcyberpunk 2077\b/i,
  /\bbioshock\b/i,
  /\bassassin'?s creed\b/i,
  /\bdark souls\b/i,
  /\belden ring\b/i,
  /\bdevil may cry\b/i,
  /\bworld of warcraft\b/i,
  /\bleague of legends\b/i,
  /\bstar fox\b/i,
  /\bcuphead\b/i,
  /\bfive nights at freddy/i,
  /\bwhere in the world is carmen sandiego/i,
  /\bcarmen sandiego\b/i
];
var COMICS_PATTERNS = [
  /\bmarvel\b/i,
  /\bdc comics\b/i,
  /\bdc\s*\/\s*vertigo\b/i,
  /\balan moore\s*\/\s*dc\b/i,
  /\bwatchmen\b/i,
  /\bdark horse comics\b/i,
  /\bimage comics\b/i,
  /\binvincible\b/i,
  /\bteenage mutant ninja turtles\b/i,
  /\bx-men\b/i,
  /\bavengers\b/i,
  /\bjustice league\b/i,
  /\bteen titans\b/i,
  /\bhellboy\b/i,
  /\bspawn\b/i,
  /\bharvey comics\b/i,
  /\barchie comics\b/i,
  /\bpeanuts\b/i,
  /\bcharles m\.? schulz\b/i,
  /\bgarfield\b/i,
  /\bcalvin and hobbes\b/i,
  /\be\.\s*c\.\s*segar\b/i,
  /\bpopeye\b/i,
  /\btintin\b/i,
  /\basterix\b/i,
  /\bthe smurfs\b/i,
  /\brichie rich\b/i,
  /\bscott pilgrim\b/i,
  /\bthe boys\b/i
];
var ANIMATION_PATTERNS = [
  /\bdisney\b/i,
  /\bpixar\b/i,
  /\bdreamworks\b/i,
  /\bnickelodeon\b/i,
  /\bcartoon network\b/i,
  /\bscooby-doo\b/i,
  /\bhanna-barbera\b/i,
  /\bthe simpsons\b/i,
  /\bfuturama\b/i,
  /\bfamily guy\b/i,
  /\bamerican dad\b/i,
  /\bbob'?s burgers\b/i,
  /\bsouth park\b/i,
  /\brick and morty\b/i,
  /\bbojack horseman\b/i,
  /\barcher\b/i,
  /\bspongebob\b/i,
  /\bavatar:\s*the last airbender\b/i,
  /\badventure time\b/i,
  /\bgravity falls\b/i,
  /\bphineas and ferb\b/i,
  /\bkim possible\b/i,
  /\bpowerpuff girls\b/i,
  /\bdexter'?s laboratory\b/i,
  /\bjimmy neutron\b/i,
  /\binvader zim\b/i,
  /\brugrats\b/i,
  /\bhey arnold\b/i,
  /\bdaria\b/i,
  /\blooney tunes\b/i,
  /\bwarner bros\.?\s*animation\b/i,
  /\btom and jerry\b/i,
  /\bwalter lantz\b/i,
  /\bwoody woodpecker\b/i,
  /\bthe flintstones\b/i,
  /\bthe jetsons\b/i,
  /\binspector gadget\b/i,
  /\bmasters of the universe\b/i,
  /\btransformers\b/i,
  /\bgargoyles\b/i,
  /\bthe muppets\b/i,
  /\bsesame street\b/i,
  /\barthur\s*\/\s*pbs\b/i,
  /\balvin and the chipmunks\b/i,
  /\bbluey\b/i,
  /\bpeppa pig\b/i,
  /\bthe incredibles\b/i,
  /\bmonsters,?\s*inc/i,
  /\btoy story\b/i,
  /\bfinding nemo\b/i,
  /\bfinding dory\b/i,
  /\binside out\b/i,
  /\bwall-?e\b/i,
  /\bratatouille\b/i,
  /\bcars\b/i,
  /\bup\s*\(2009\)/i,
  /\bcoco\b/i,
  /\bencanto\b/i,
  /\bfrozen\b/i,
  /\bmoana\b/i,
  /\bthe lion king\b/i,
  /\baladdin\b/i,
  /\bthe little mermaid\b/i,
  /\bbeauty and the beast\b/i,
  /\bsleeping beauty\b/i,
  /\bcinderella\b/i,
  /\bsnow white\b/i,
  /\b101 dalmatians\b/i,
  /\bmulan\b/i,
  /\blilo & stitch\b/i,
  /\bthe princess and the frog\b/i,
  /\bthe emperor'?s new groove\b/i,
  /\bbig hero 6\b/i,
  /\bzootopia\b/i,
  /\bwreck-it ralph\b/i,
  /\btangled\b/i,
  /\bbrave\b/i,
  /\bshrek\b/i,
  /\bkung fu panda\b/i,
  /\bhow to train your dragon\b/i,
  /\bmegamind\b/i,
  /\bmadagascar\b/i,
  /\bdespicable me\b/i,
  /\bminions\b/i,
  /\bice age\b/i,
  /\bhotel transylvania\b/i,
  /\bthe iron giant\b/i,
  /\bthe nightmare before christmas\b/i,
  /\bwho framed roger rabbit\b/i,
  /\bpinocchio\b/i,
  /\bdumbo\b/i,
  /\bwallace & gromit\b/i,
  /\bthe pink panther\b/i,
  /\bthe land before time\b/i
];
var REAL_WORLD_PATTERNS = [
  /\bhistory\b/i,
  /\bhistorical\b/i,
  /\bamerican history\b/i,
  /\bancient (egypt|rome|greece|macedonia)\b/i,
  /\bbritish monarchy\b/i,
  /\bfrench empire\b/i,
  /\bmongol empire\b/i,
  /\btudor england\b/i,
  /\bamerican old west\b/i,
  /\bamerican red cross\b/i,
  /\bnasa\b/i,
  /\bsoviet space\b/i,
  /\bscience\b/i,
  /\bphysics\b/i,
  /\bmusic\b/i,
  /\bthe beatles\b/i,
  /\bguns n'? roses\b/i,
  /\bqueen\s*\/\s*rock\b/i,
  /\bpop music\b/i,
  /\brock\b/i,
  /\bcelebrity\b/i,
  /\bculinary icon\b/i,
  /\bfood network\b/i,
  /\bgreat british bake/i,
  /\bprocter & gamble\b/i,
  /\bmascot\b/i,
  /\bbrand\b/i,
  /\bkfc\b/i,
  /\bmcdonald/i,
  /\bkellogg/i,
  /\bgeneral mills\b/i,
  /\bgeico\b/i,
  /\bmichelin\b/i,
  /\bpillsbury\b/i,
  /\bcheetos\b/i,
  /\bplanters\b/i,
  /\bquaker\b/i,
  /\bgreen giant\b/i,
  /\bkool-aid\b/i,
  /\bwwe\b/i,
  /\bpro wrestling\b/i,
  /\bsports\b/i,
  /\breal life\b/i,
  /\bauthor & travel\b/i,
  /\bamerican history \/ musical\b/i,
  /\bclassical music\b/i,
  /\bcountry music\b/i,
  /\bpop icon\b/i
];
var BOOKS_PATTERNS = [
  /\barthur conan doyle\b/i,
  /\bagatha christie\b/i,
  /\bcarolyn keene\b/i,
  /\broald dahl\b/i,
  /\bdr\.?\s*seuss\b/i,
  /\bbram stoker\b/i,
  /\bmary shelley\b/i,
  /\bjohnston mcculley\b/i,
  /\bmichael bond\b/i,
  /\ba\.\s*a\.\s*milne\b/i,
  /\bj\.?\s*m\.?\s*barrie\b/i,
  /\bgaston leroux\b/i,
  /\bcarlo collodi\b/i,
  /\blewis carroll\b/i,
  /\balice in wonderland\b/i,
  /\brick riordan\b/i,
  /\bmargery williams\b/i,
  /\be\.\s*t\.\s*a\.\s*hoffmann\b/i,
  /\ba christmas carol\b/i,
  /\bcharles dickens\b/i,
  /\bcharlotte bront/i,
  /\bjane austen\b/i,
  /\bf\.\s*scott fitzgerald\b/i,
  /\bl\.\s*m\.\s*montgomery\b/i,
  /\bastrid lindgren\b/i,
  /\bmark twain\b/i,
  /\bstephen king\b/i,
  /\banne rice\b/i,
  /\binterview with the vampire\b/i,
  /\brobert louis stevenson\b/i,
  /\bwashington irving\b/i,
  /\bwhere'?s waldo\b/i,
  /\bmartin handford\b/i,
  /\bfolklore\b/i,
  /\bmythology\b/i,
  /\bmyth\b/i,
  /\barthurian legend\b/i,
  /\bfairy tale\b/i,
  /\bliterature\b/i,
  /\bnovel\b/i,
  /\bbook/i,
  /\bhomer\b/i,
  /\bshakespeare\b/i,
  /\bfrankenstein\b/i,
  /\bdracula\b/i,
  /\bpeter pan\b/i,
  /\bmatilda\b/i,
  /\bpercy jackson\b/i,
  /\bpaddington\b/i,
  /\bsherlock holmes\b/i,
  /\bannie\b/i,
  /\bthe great gatsby\b/i
];
var TV_PATTERNS = [
  /\bbreaking bad\b/i,
  /\bbetter call saul\b/i,
  /\bgame of thrones\b/i,
  /\bstranger things\b/i,
  /\bthe office\b/i,
  /\bparks and recreation\b/i,
  /\bfriends\b/i,
  /\bseinfeld\b/i,
  /\bdoctor who\b/i,
  /\bstar trek\b/i,
  /\bcolumbo\b/i,
  /\bmonk\b/i,
  /\bveronica mars\b/i,
  /\bfamily matters\b/i,
  /\bthe bear\b/i,
  /\bheroes\b/i,
  /\bbuffy\b/i,
  /\bwhat we do in the shadows\b/i,
  /\balf\b/i,
  /\bmork & mindy\b/i,
  /\bdisney channel\b/i,
  /\bhannah montana\b/i,
  /\bthe west wing\b/i,
  /\bveep\b/i,
  /\bhouse of cards\b/i,
  /\bhouse,?\s*m\.?d\.?\b/i,
  /\bgrey'?s anatomy\b/i,
  /\bsuccession\b/i,
  /\bted lasso\b/i,
  /\bthe addams family\b/i,
  /\bthe mandalorian\b/i,
  /\bsherlock\s*\(bbc\)/i,
  /\bthe twilight zone\b/i,
  /\bx-files\b/i,
  /\bthe sopranos\b/i,
  /\bfleabag\b/i,
  /\bmalcolm in the middle\b/i,
  /\bsaved by the bell\b/i,
  /\btwin peaks\b/i,
  /\btv\s*series\b/i,
  /\bsitcom\b/i,
  /\btelevision\b/i,
  /\bnetflix\b/i,
  /\bhbo\b/i
];
var MOVIES_PATTERNS = [
  /\bstar wars\b/i,
  /\bharry potter\b/i,
  /\blord of the rings\b/i,
  /\bthe hobbit\b/i,
  /\bback to the future\b/i,
  /\bindiana jones\b/i,
  /\bpirates of the caribbean\b/i,
  /\bthe matrix\b/i,
  /\bthe terminator\b/i,
  /\bterminator 2\b/i,
  /\bghostbusters\b/i,
  /\baustin powers\b/i,
  /\bjames bond\b/i,
  /\b007\b/i,
  /\bfast & furious\b/i,
  /\bknives out\b/i,
  /\bglass onion\b/i,
  /\bmad max\b/i,
  /\bnightmare on elm street\b/i,
  /\bfriday the 13th\b/i,
  /\bscream\b/i,
  /\bchild'?s play\b/i,
  /\bbeetlejuice\b/i,
  /\bghost \(1990\)/i,
  /\bace ventura\b/i,
  /\bbill & ted\b/i,
  /\bthe hunger games\b/i,
  /\bthe princess bride\b/i,
  /\btwilight\b/i,
  /\bbarbie\b/i,
  /\bavatar\b/i,
  /\bjurassic park\b/i,
  /\bjurassic world\b/i,
  /\be\.t\./i,
  /\balien\b/i,
  /\bhome alone\b/i,
  /\bthe wizard of oz\b/i,
  /\bthe devil wears prada\b/i,
  /\blegally blonde\b/i,
  /\bdie hard\b/i,
  /\bsilence of the lambs\b/i,
  /\bschool of rock\b/i,
  /\bmary poppins\b/i,
  /\btoho\b/i,
  /\bgodzilla\b/i,
  /\b300\b/i,
  /\bted \(2012\)/i,
  /\bnosferatu\b/i,
  /\bfilm\b/i,
  /\bmovie\b/i,
  /\bcinema\b/i,
  /\bmean girls\b/i,
  /\bforrest gump\b/i,
  /\btitanic\b/i,
  /\bjaws\b/i,
  /\brock[ey]\b/i,
  /\btop gun\b/i,
  /\bmission:\s*impossible\b/i,
  /\bjohn wick\b/i,
  /\bdune\b/i,
  /\bwilly wonka\b/i
];
function classifyCharacterMedia(name, origin = "", explicitMediaType) {
  if (explicitMediaType) return explicitMediaType;
  const originText = origin.trim();
  const combined = `${originText} ${name}`.trim();
  const lowerName = name.toLowerCase();
  if (lowerName.includes("pikachu") || lowerName.includes("ash ketchum") || lowerName.includes("ditto") || lowerName.includes("jigglypuff") || lowerName.includes("misty") || lowerName.includes("mewtwo")) {
    return "anime";
  }
  if (lowerName.includes("barbie") && originText.toLowerCase().includes("2023")) {
    return "movies";
  }
  if (lowerName.includes("santa claus") || lowerName.includes("frosty the snowman")) {
    return "books";
  }
  if (lowerName.includes("king leonidas") || lowerName.includes("napoleon") || lowerName.includes("cleopatra") || lowerName.includes("julius caesar") || lowerName.includes("abraham lincoln") || lowerName.includes("alexander hamilton")) {
    return "real_world";
  }
  if (lowerName.includes("din djarin") || lowerName.includes("mandalorian")) {
    return "tv";
  }
  if (lowerName.includes("winnie the pooh") || lowerName.includes("tinker bell") || lowerName.includes("pinocchio") || lowerName.includes("peter pan")) {
    return "animation";
  }
  if (ANIME_PATTERNS.some((re) => re.test(originText))) return "anime";
  if (GAMES_PATTERNS.some((re) => re.test(originText))) return "games";
  if (COMICS_PATTERNS.some((re) => re.test(originText))) return "comics";
  if (REAL_WORLD_PATTERNS.some((re) => re.test(originText))) return "real_world";
  if (ANIMATION_PATTERNS.some((re) => re.test(originText))) return "animation";
  if (TV_PATTERNS.some((re) => re.test(originText))) return "tv";
  if (MOVIES_PATTERNS.some((re) => re.test(originText))) return "movies";
  if (BOOKS_PATTERNS.some((re) => re.test(originText))) return "books";
  if (ANIME_PATTERNS.some((re) => re.test(combined))) return "anime";
  if (GAMES_PATTERNS.some((re) => re.test(combined))) return "games";
  if (COMICS_PATTERNS.some((re) => re.test(combined))) return "comics";
  if (REAL_WORLD_PATTERNS.some((re) => re.test(combined))) return "real_world";
  if (ANIMATION_PATTERNS.some((re) => re.test(combined))) return "animation";
  if (TV_PATTERNS.some((re) => re.test(combined))) return "tv";
  if (BOOKS_PATTERNS.some((re) => re.test(combined))) return "books";
  return "movies";
}
function normalizeMediaTypes(raw) {
  const validSet = new Set(ALL_MEDIA_TYPES);
  let list = [];
  if (Array.isArray(raw)) {
    list = raw.map((item) => String(item).trim().toLowerCase());
  } else if (typeof raw === "string" && raw.trim().length > 0) {
    list = raw.split(",").map((item) => item.trim().toLowerCase()).filter(Boolean);
  }
  const filtered = Array.from(new Set(list.filter((item) => validSet.has(item))));
  return filtered.length > 0 ? filtered : [...ALL_MEDIA_TYPES];
}
function isCharacterAllowedForMedia(character, enabledMediaTypes) {
  if (!enabledMediaTypes || enabledMediaTypes.length === 0 || enabledMediaTypes.length >= ALL_MEDIA_TYPES.length) {
    return true;
  }
  const mediaType = classifyCharacterMedia(character.name, character.origin, character.mediaType);
  return enabledMediaTypes.includes(mediaType);
}

// public/assets/aistudio/Commonalities_6c05b138.json
var Commonalities_6c05b138_default = [
  { id: 201, trait: "Both characters are from movies that grossed over a billion dollars.", breadth: "broad", requiredMedia: ["movies", "animation", "comics"] },
  { id: 202, trait: "Both characters are smart.", breadth: "broad" },
  { id: 203, trait: "Both characters don't wear trousers.", breadth: "broad" },
  { id: 204, trait: "Both characters are royalty (kings, queens, princes, or princesses).", breadth: "broad" },
  { id: 205, trait: "Both characters are animals or animal-like creatures.", breadth: "broad" },
  { id: 206, trait: "Both characters are rich or wealthy.", breadth: "broad" },
  { id: 207, trait: "Both characters can fly.", breadth: "broad" },
  { id: 208, trait: "Both characters are villains or bad guys.", breadth: "broad" },
  { id: 209, trait: "Both characters are superheroes or masked crime-fighters.", breadth: "broad", requiredMedia: ["comics", "animation", "anime", "movies"] },
  { id: 210, trait: "Both characters are parents.", breadth: "broad" },
  { id: 211, trait: "Both characters are kids or teenagers.", breadth: "broad" },
  { id: 212, trait: "Both characters have red or orange hair.", breadth: "broad" },
  { id: 213, trait: "Both characters have beards or mustaches.", breadth: "broad" },
  { id: 214, trait: "Both characters are famous for being funny or goofy.", breadth: "broad" },
  { id: 215, trait: "Both characters are orphans.", breadth: "broad" },
  { id: 216, trait: "Both characters are famously strong or muscular.", breadth: "broad" },
  { id: 217, trait: "Both characters famously wear red.", breadth: "broad" },
  { id: 218, trait: "Both characters are leaders, captains, or bosses.", breadth: "broad" },
  { id: 219, trait: "Both characters are robots, aliens, or monsters.", breadth: "broad" },
  { id: 220, trait: "Both characters are musical or famous for singing.", breadth: "broad" },
  { id: 221, trait: "Both characters are from Disney or Pixar.", breadth: "broad", requiredMedia: ["animation"] },
  { id: 222, trait: "Both characters are yellow or famously wear yellow.", breadth: "broad" },
  { id: 1, trait: "Both characters have artificial, robotic, or cybernetic limbs.", breadth: "medium" },
  { id: 2, trait: "Both characters are known for an iconic scar, eyepatch, or facial marking.", breadth: "broad" },
  { id: 3, trait: "Both characters possess superhuman durability or regenerative healing.", breadth: "medium" },
  { id: 4, trait: "Both characters conceal their true face behind a mask, helmet, or heavy disguise.", breadth: "broad" },
  { id: 5, trait: "Both characters share a distinct, non-human hair or skin color (e.g., silver hair, green skin).", breadth: "broad" },
  { id: 6, trait: "Both characters underwent an experiment or transformation that permanently changed them.", breadth: "medium" },
  { id: 7, trait: "Both characters wear an iconic longcoat, cape, or cloak.", breadth: "broad" },
  { id: 10, trait: "Both characters are notably tiny or towering compared to everyone around them.", breadth: "broad" },
  { id: 11, trait: "Both characters have prominent horns, wings, or animal appendages.", breadth: "broad" },
  { id: 12, trait: "Both characters are fathers.", breadth: "broad" },
  { id: 13, trait: "Both characters have a spouse or a canonical romantic partner.", breadth: "broad" },
  { id: 14, trait: "Both characters are accompanied by a loyal pet or animal companion.", breadth: "broad" },
  { id: 15, trait: "Both characters are motivated by avenging a lost family member.", breadth: "medium" },
  { id: 16, trait: "Both characters mentor a younger hero or prot\xE9g\xE9.", breadth: "broad" },
  { id: 17, trait: "Both characters are the last surviving member of their clan, race, or order.", breadth: "medium" },
  { id: 18, trait: "Both characters are royalty who were exiled or renounced their throne.", breadth: "medium" },
  { id: 20, trait: "Both characters share an intense rivalry with a former friend.", breadth: "medium" },
  { id: 22, trait: "Both characters have a famous sibling or evil twin.", breadth: "broad" },
  { id: 24, trait: "Both characters wield a legendary, named weapon (like a famous sword, hammer, or staff).", breadth: "broad" },
  { id: 27, trait: "Both characters can control a natural element (like fire, ice, lightning, or water).", breadth: "broad" },
  { id: 28, trait: "Both characters travel in an iconic vehicle, mount, or starship.", breadth: "broad" },
  { id: 29, trait: "Both characters can travel through time or manipulate time.", breadth: "broad" },
  { id: 31, trait: "Both characters have psychic or telekinetic powers.", breadth: "medium" },
  { id: 33, trait: "Both characters are master archers or sharpshooters.", breadth: "medium" },
  { id: 35, trait: "Both characters are morally grey antiheroes.", breadth: "broad" },
  { id: 36, trait: "Both characters started out as villains before turning good.", breadth: "broad" },
  { id: 38, trait: "Both characters were frozen or trapped in stasis for a long time.", breadth: "medium" },
  { id: 40, trait: "Both characters died and came back to life.", breadth: "broad" },
  { id: 46, trait: "Both characters serve as commercial or food brand mascots.", breadth: "broad", requiredMedia: ["real_world"] },
  { id: 47, trait: "Both characters have an obsessive love for a specific food or drink.", breadth: "broad" },
  { id: 48, trait: "Both characters regularly break the fourth wall and talk to the audience.", breadth: "medium" },
  { id: 49, trait: "Both characters debuted in the 1980s or 1990s.", breadth: "broad" },
  { id: 52, trait: "Both characters work as detectives, investigators, or bounty hunters.", breadth: "broad" },
  { id: 53, trait: "Both characters are eccentric scientists or inventors.", breadth: "broad" },
  { id: 55, trait: "Both characters are known for a famous catchphrase.", breadth: "broad" },
  { id: 57, trait: "Both characters wear white cartoon or formal gloves.", breadth: "broad" },
  { id: 58, trait: "Both characters are predominantly green.", breadth: "broad" },
  { id: 59, trait: "Both characters are predominantly blue.", breadth: "broad" },
  { id: 60, trait: "Both characters are predominantly purple or pink.", breadth: "broad" },
  { id: 61, trait: "Both characters are prehistoric beings (dinosaurs or cavemen).", breadth: "medium" },
  { id: 62, trait: "Both characters are aquatic or live underwater.", breadth: "broad" },
  { id: 64, trait: 'Both characters share the first name "John" (or Jon/Jonathan).', breadth: "medium" },
  { id: 65, trait: 'Both characters share the first name "James" (or Jim/Jimmy).', breadth: "medium" },
  { id: 66, trait: 'Both characters share the first name "Jack" (or Jackson/Jackie).', breadth: "medium" },
  { id: 67, trait: "Both characters are core members of a four-person team or quartet.", breadth: "medium" },
  { id: 68, trait: "Both characters are purely irredeemable, iconic main villains.", breadth: "broad" },
  { id: 71, trait: "Both characters are completely bald or lack head hair.", breadth: "broad" },
  { id: 72, trait: "Both characters wear prominent glasses, spectacles, or goggles.", breadth: "broad" },
  { id: 73, trait: "Both characters wear an iconic hat that rarely comes off.", breadth: "broad" },
  { id: 76, trait: "Both characters are martial arts experts.", breadth: "medium" },
  { id: 77, trait: "Both characters are chefs, bakers, or culinary masters.", breadth: "broad" },
  { id: 78, trait: "Both characters are ghosts, spirits, or undead.", breadth: "broad" },
  { id: 84, trait: "Both characters are robots or androids with human emotions.", breadth: "broad" },
  { id: 85, trait: "Both characters are bounty hunters or mercenaries.", breadth: "medium" },
  { id: 86, trait: "Both characters are shapeshifters or mimics.", breadth: "broad" },
  { id: 89, trait: "Both characters are vampires or blood-drinking creatures.", breadth: "broad" },
  { id: 90, trait: "Both characters are aliens living on Earth.", breadth: "broad" },
  { id: 94, trait: "Both characters are gods, deities, or demigods.", breadth: "medium" },
  { id: 107, trait: "Both characters are beloved comic-relief sidekicks.", breadth: "broad" },
  { id: 108, trait: "Both characters were magically transformed into an animal or creature.", breadth: "medium" },
  { id: 112, trait: "Both characters are teachers, professors, or school headmasters.", breadth: "broad" },
  { id: 118, trait: "Both characters were raised in the wild or by animals.", breadth: "medium" },
  { id: 121, trait: "Both characters are toys, puppets, or figures brought to life.", breadth: "medium" },
  { id: 131, trait: "Both characters have a famous signature laugh.", breadth: "broad" },
  { id: 163, trait: "Both characters are politicians or world leaders.", breadth: "broad" },
  { id: 164, trait: "Both characters have regular day jobs.", breadth: "broad" },
  { id: 165, trait: "Both characters are motivated by protecting a specific city or home.", breadth: "broad" },
  { id: 166, trait: "Both characters belong to a famous team, organization, or squad.", breadth: "broad" },
  { id: 167, trait: "Both characters are known for one signature outfit they almost always wear.", breadth: "broad" },
  { id: 168, trait: "Both characters experienced a major betrayal in their story.", breadth: "broad" },
  { id: 169, trait: "Both characters have a secret identity or double life.", breadth: "broad" },
  { id: 170, trait: "Both characters fight using long-range weapons (bows, blasters, or gadgets).", breadth: "broad" },
  { id: 171, trait: "Both characters follow a strict personal code of honor.", breadth: "broad" },
  { id: 172, trait: "Both characters come from a magical or supernatural world.", breadth: "broad" },
  { id: 173, trait: "Both characters have a famous mentor or teacher who guided them.", breadth: "broad" },
  { id: 174, trait: "Both characters have a famous weakness or tragic flaw.", breadth: "broad" }
];

// public/assets/aistudio/TopCharacters_b19eb45c.json
var TopCharacters_b19eb45c_default = [
  { id: 1, name: "Darth Vader", origin: "Star Wars" },
  { id: 2, name: "Luke Skywalker", origin: "Star Wars" },
  { id: 3, name: "Han Solo", origin: "Star Wars" },
  { id: 4, name: "Princess Leia", origin: "Star Wars" },
  { id: 5, name: "Yoda", origin: "Star Wars" },
  { id: 6, name: "Obi-Wan Kenobi", origin: "Star Wars" },
  { id: 7, name: "Boba Fett", origin: "Star Wars" },
  { id: 8, name: "Chewbacca", origin: "Star Wars" },
  { id: 9, name: "R2-D2", origin: "Star Wars" },
  { id: 10, name: "C-3PO", origin: "Star Wars" },
  { id: 11, name: "Darth Maul", origin: "Star Wars" },
  { id: 12, name: "Emperor Palpatine", origin: "Star Wars" },
  { id: 13, name: "Din Djarin (The Mandalorian)", origin: "Star Wars" },
  { id: 14, name: "Grogu (Baby Yoda)", origin: "Star Wars" },
  { id: 15, name: "Ahsoka Tano", origin: "Star Wars" },
  { id: 16, name: "Kylo Ren", origin: "Star Wars" },
  { id: 17, name: "Indiana Jones", origin: "Indiana Jones" },
  { id: 18, name: "James Bond", origin: "007" },
  { id: 19, name: "Ernst Stavro Blofeld", origin: "007" },
  { id: 20, name: "Oddjob", origin: "007" },
  { id: 21, name: "Jaws (Richard Kiel)", origin: "007" },
  { id: 22, name: "Sherlock Holmes", origin: "Sherlock Holmes" },
  { id: 23, name: "Dr. John Watson", origin: "Sherlock Holmes" },
  { id: 24, name: "Professor James Moriarty", origin: "Sherlock Holmes" },
  { id: 25, name: "Harry Potter", origin: "Harry Potter" },
  { id: 26, name: "Hermione Granger", origin: "Harry Potter" },
  { id: 27, name: "Ron Weasley", origin: "Harry Potter" },
  { id: 28, name: "Albus Dumbledore", origin: "Harry Potter" },
  { id: 29, name: "Severus Snape", origin: "Harry Potter" },
  { id: 30, name: "Lord Voldemort", origin: "Harry Potter" },
  { id: 31, name: "Rubeus Hagrid", origin: "Harry Potter" },
  { id: 32, name: "Draco Malfoy", origin: "Harry Potter" },
  { id: 33, name: "Dobby", origin: "Harry Potter" },
  { id: 34, name: "Sirius Black", origin: "Harry Potter" },
  { id: 35, name: "Bellatrix Lestrange", origin: "Harry Potter" },
  { id: 36, name: "Frodo Baggins", origin: "The Lord of the Rings" },
  { id: 37, name: "Gandalf", origin: "The Lord of the Rings" },
  { id: 38, name: "Aragorn", origin: "The Lord of the Rings" },
  { id: 39, name: "Legolas", origin: "The Lord of the Rings" },
  { id: 40, name: "Gimli", origin: "The Lord of the Rings" },
  { id: 41, name: "Gollum (Sm\xE9agol)", origin: "The Lord of the Rings" },
  { id: 42, name: "Samwise Gamgee", origin: "The Lord of the Rings" },
  { id: 43, name: "Sauron", origin: "The Lord of the Rings" },
  { id: 44, name: "Saruman", origin: "The Lord of the Rings" },
  { id: 45, name: "Bilbo Baggins", origin: "The Hobbit" },
  { id: 46, name: "Spider-Man (Peter Parker)", origin: "Marvel" },
  { id: 47, name: "Miles Morales", origin: "Marvel" },
  { id: 48, name: "Iron Man (Tony Stark)", origin: "Marvel" },
  { id: 49, name: "Captain America (Steve Rogers)", origin: "Marvel" },
  { id: 50, name: "Thor", origin: "Marvel" },
  { id: 51, name: "Hulk (Bruce Banner)", origin: "Marvel" },
  { id: 52, name: "Black Widow (Natasha Romanoff)", origin: "Marvel" },
  { id: 53, name: "Hawkeye (Clint Barton)", origin: "Marvel" },
  { id: 54, name: "Wolverine (Logan)", origin: "Marvel" },
  { id: 55, name: "Deadpool (Wade Wilson)", origin: "Marvel" },
  { id: 56, name: "Thanos", origin: "Marvel" },
  { id: 57, name: "Loki", origin: "Marvel" },
  { id: 58, name: "Magneto", origin: "Marvel" },
  { id: 59, name: "Professor X (Charles Xavier)", origin: "Marvel" },
  { id: 60, name: "Cyclops (Scott Summers)", origin: "Marvel" },
  { id: 61, name: "Storm (Ororo Munroe)", origin: "Marvel" },
  { id: 62, name: "Jean Grey", origin: "Marvel" },
  { id: 63, name: "Rogue", origin: "Marvel" },
  { id: 64, name: "Gambit", origin: "Marvel" },
  { id: 65, name: "Nightcrawler", origin: "Marvel" },
  { id: 66, name: "Venom (Eddie Brock)", origin: "Marvel" },
  { id: 67, name: "Green Goblin (Norman Osborn)", origin: "Marvel" },
  { id: 68, name: "Doctor Octopus (Otto Octavius)", origin: "Marvel" },
  { id: 69, name: "Doctor Doom (Victor Von Doom)", origin: "Marvel" },
  { id: 70, name: "Black Panther (T'Challa)", origin: "Marvel" },
  { id: 71, name: "Doctor Strange (Stephen Strange)", origin: "Marvel" },
  { id: 72, name: "Scarlet Witch (Wanda Maximoff)", origin: "Marvel" },
  { id: 73, name: "Vision", origin: "Marvel" },
  { id: 74, name: "Star-Lord (Peter Quill)", origin: "Marvel" },
  { id: 75, name: "Groot", origin: "Marvel" },
  { id: 76, name: "Rocket Raccoon", origin: "Marvel" },
  { id: 77, name: "Daredevil (Matt Murdock)", origin: "Marvel" },
  { id: 78, name: "The Punisher (Frank Castle)", origin: "Marvel" },
  { id: 79, name: "Blade", origin: "Marvel" },
  { id: 80, name: "Ghost Rider (Johnny Blaze)", origin: "Marvel" },
  { id: 81, name: "Silver Surfer", origin: "Marvel" },
  { id: 82, name: "Galactus", origin: "Marvel" },
  { id: 83, name: "Nick Fury", origin: "Marvel" },
  { id: 84, name: "Winter Soldier (Bucky Barnes)", origin: "Marvel" },
  { id: 85, name: "Kingpin (Wilson Fisk)", origin: "Marvel" },
  { id: 86, name: "Batman (Bruce Wayne)", origin: "DC" },
  { id: 87, name: "Superman (Clark Kent)", origin: "DC" },
  { id: 88, name: "Wonder Woman (Diana Prince)", origin: "DC" },
  { id: 89, name: "The Joker", origin: "DC" },
  { id: 90, name: "Harley Quinn", origin: "DC" },
  { id: 91, name: "Catwoman (Selina Kyle)", origin: "DC" },
  { id: 92, name: "Robin (Dick Grayson)", origin: "DC" },
  { id: 93, name: "The Flash (Barry Allen)", origin: "DC" },
  { id: 94, name: "Aquaman (Arthur Curry)", origin: "DC" },
  { id: 95, name: "Green Lantern (Hal Jordan)", origin: "DC" },
  { id: 96, name: "Cyborg (Victor Stone)", origin: "DC" },
  { id: 97, name: "Lex Luthor", origin: "DC" },
  { id: 98, name: "Bane", origin: "DC" },
  { id: 99, name: "Two-Face (Harvey Dent)", origin: "DC" },
  { id: 100, name: "The Riddler (Edward Nygma)", origin: "DC" },
  { id: 101, name: "The Penguin (Oswald Cobblepot)", origin: "DC" },
  { id: 102, name: "Poison Ivy", origin: "DC" },
  { id: 103, name: "Mr. Freeze", origin: "DC" },
  { id: 104, name: "Scarecrow (Jonathan Crane)", origin: "DC" },
  { id: 105, name: "Darkseid", origin: "DC" },
  { id: 106, name: "Deathstroke (Slade Wilson)", origin: "DC" },
  { id: 107, name: "Peacemaker", origin: "DC" },
  { id: 108, name: "John Constantine", origin: "DC" },
  { id: 109, name: "Rorschach", origin: "Watchmen" },
  { id: 110, name: "Doctor Manhattan", origin: "Watchmen" },
  { id: 111, name: "Homelander", origin: "The Boys" },
  { id: 112, name: "Billy Butcher", origin: "The Boys" },
  { id: 113, name: "Omni-Man (Nolan Grayson)", origin: "Invincible" },
  { id: 114, name: "Invincible (Mark Grayson)", origin: "Invincible" },
  { id: 115, name: "Hellboy", origin: "Dark Horse Comics" },
  { id: 116, name: "Spawn (Al Simmons)", origin: "Image Comics" },
  { id: 117, name: "Rick Grimes", origin: "The Walking Dead" },
  { id: 118, name: "Negan", origin: "The Walking Dead" },
  { id: 119, name: "Michonne", origin: "The Walking Dead" },
  { id: 120, name: "Daryl Dixon", origin: "The Walking Dead" },
  { id: 121, name: "Leonardo", origin: "Teenage Mutant Ninja Turtles" },
  { id: 122, name: "Michelangelo", origin: "Teenage Mutant Ninja Turtles" },
  { id: 123, name: "Donatello", origin: "Teenage Mutant Ninja Turtles" },
  { id: 124, name: "Raphael", origin: "Teenage Mutant Ninja Turtles" },
  { id: 125, name: "Master Splinter", origin: "Teenage Mutant Ninja Turtles" },
  { id: 126, name: "Shredder", origin: "Teenage Mutant Ninja Turtles" },
  { id: 127, name: "Optimus Prime", origin: "Transformers" },
  { id: 128, name: "Megatron", origin: "Transformers" },
  { id: 129, name: "Bumblebee", origin: "Transformers" },
  { id: 130, name: "Starscream", origin: "Transformers" },
  { id: 131, name: "He-Man", origin: "Masters of the Universe" },
  { id: 132, name: "Skeletor", origin: "Masters of the Universe" },
  { id: 133, name: "Lion-O", origin: "ThunderCats" },
  { id: 134, name: "Cobra Commander", origin: "G.I. Joe" },
  { id: 135, name: "Snake Eyes", origin: "G.I. Joe" },
  { id: 136, name: "Tommy Oliver (Green/White Ranger)", origin: "Power Rangers" },
  { id: 137, name: "Rita Repulsa", origin: "Power Rangers" },
  { id: 138, name: "Super Mario", origin: "Super Mario" },
  { id: 139, name: "Luigi", origin: "Super Mario" },
  { id: 140, name: "Princess Peach", origin: "Super Mario" },
  { id: 141, name: "Bowser", origin: "Super Mario" },
  { id: 142, name: "Yoshi", origin: "Super Mario" },
  { id: 143, name: "Wario", origin: "Super Mario" },
  { id: 144, name: "Waluigi", origin: "Super Mario" },
  { id: 145, name: "Toad", origin: "Super Mario" },
  { id: 146, name: "Donkey Kong", origin: "Donkey Kong" },
  { id: 147, name: "Link", origin: "The Legend of Zelda" },
  { id: 148, name: "Princess Zelda", origin: "The Legend of Zelda" },
  { id: 149, name: "Ganondorf", origin: "The Legend of Zelda" },
  { id: 150, name: "Pikachu", origin: "Pok\xE9mon" },
  { id: 151, name: "Charizard", origin: "Pok\xE9mon" },
  { id: 152, name: "Mewtwo", origin: "Pok\xE9mon" },
  { id: 153, name: "Meowth", origin: "Pok\xE9mon" },
  { id: 154, name: "Sonic the Hedgehog", origin: "Sonic the Hedgehog" },
  { id: 155, name: "Dr. Eggman (Robotnik)", origin: "Sonic the Hedgehog" },
  { id: 156, name: 'Miles "Tails" Prower', origin: "Sonic the Hedgehog" },
  { id: 157, name: "Knuckles the Echidna", origin: "Sonic the Hedgehog" },
  { id: 158, name: "Shadow the Hedgehog", origin: "Sonic the Hedgehog" },
  { id: 159, name: "Kirby", origin: "Kirby" },
  { id: 160, name: "King Dedede", origin: "Kirby" },
  { id: 161, name: "Meta Knight", origin: "Kirby" },
  { id: 162, name: "Samus Aran", origin: "Metroid" },
  { id: 163, name: "Solid Snake", origin: "Metal Gear Solid" },
  { id: 164, name: "Big Boss", origin: "Metal Gear Solid" },
  { id: 165, name: "Raiden", origin: "Metal Gear Solid" },
  { id: 166, name: "Revolver Ocelot", origin: "Metal Gear Solid" },
  { id: 167, name: "Pac-Man", origin: "Pac-Man" },
  { id: 168, name: "Mega Man", origin: "Mega Man" },
  { id: 169, name: "Ryu", origin: "Street Fighter" },
  { id: 170, name: "Ken Masters", origin: "Street Fighter" },
  { id: 171, name: "Chun-Li", origin: "Street Fighter" },
  { id: 172, name: "M. Bison", origin: "Street Fighter" },
  { id: 173, name: "Guile", origin: "Street Fighter" },
  { id: 174, name: "Akuma", origin: "Street Fighter" },
  { id: 175, name: "Scorpion", origin: "Mortal Kombat" },
  { id: 176, name: "Sub-Zero", origin: "Mortal Kombat" },
  { id: 177, name: "Raiden", origin: "Mortal Kombat" },
  { id: 178, name: "Liu Kang", origin: "Mortal Kombat" },
  { id: 179, name: "Johnny Cage", origin: "Mortal Kombat" },
  { id: 180, name: "Shao Kahn", origin: "Mortal Kombat" },
  { id: 181, name: "Cloud Strife", origin: "Final Fantasy VII" },
  { id: 182, name: "Sephiroth", origin: "Final Fantasy VII" },
  { id: 183, name: "Tifa Lockhart", origin: "Final Fantasy VII" },
  { id: 184, name: "Aerith Gainsborough", origin: "Final Fantasy VII" },
  { id: 185, name: "Lara Croft", origin: "Tomb Raider" },
  { id: 186, name: "Master Chief", origin: "Halo" },
  { id: 187, name: "Cortana", origin: "Halo" },
  { id: 188, name: "Kratos", origin: "God of War" },
  { id: 189, name: "Doom Slayer (Doomguy)", origin: "DOOM" },
  { id: 190, name: "Geralt of Rivia", origin: "The Witcher" },
  { id: 191, name: "Arthur Morgan", origin: "Red Dead Redemption 2" },
  { id: 192, name: "John Marston", origin: "Red Dead Redemption" },
  { id: 193, name: "Trevor Philips", origin: "Grand Theft Auto V" },
  { id: 194, name: 'Carl "CJ" Johnson', origin: "Grand Theft Auto: San Andreas" },
  { id: 195, name: "Niko Bellic", origin: "Grand Theft Auto IV" },
  { id: 196, name: "Leon S. Kennedy", origin: "Resident Evil" },
  { id: 197, name: "Jill Valentine", origin: "Resident Evil" },
  { id: 198, name: "Albert Wesker", origin: "Resident Evil" },
  { id: 199, name: "Lady Dimitrescu", origin: "Resident Evil" },
  { id: 200, name: "Nemesis", origin: "Resident Evil" },
  { id: 201, name: "Crash Bandicoot", origin: "Crash Bandicoot" },
  { id: 202, name: "Dr. Neo Cortex", origin: "Crash Bandicoot" },
  { id: 203, name: "Spyro the Dragon", origin: "Spyro" },
  { id: 204, name: "Ezio Auditore", origin: "Assassin's Creed" },
  { id: 205, name: "Agent 47", origin: "Hitman" },
  { id: 206, name: "Gordon Freeman", origin: "Half-Life" },
  { id: 207, name: "GLaDOS", origin: "Portal" },
  { id: 208, name: "Steve", origin: "Minecraft" },
  { id: 209, name: "Creeper", origin: "Minecraft" },
  { id: 210, name: "Sans", origin: "Undertale" },
  { id: 211, name: "Freddy Fazbear", origin: "Five Nights at Freddy's" },
  { id: 212, name: "Springtrap (William Afton)", origin: "Five Nights at Freddy's" },
  { id: 213, name: "Joel Miller", origin: "The Last of Us" },
  { id: 214, name: "Ellie", origin: "The Last of Us" },
  { id: 215, name: "Nathan Drake", origin: "Uncharted" },
  { id: 216, name: "Dante", origin: "Devil May Cry" },
  { id: 217, name: "Vergil", origin: "Devil May Cry" },
  { id: 218, name: "Bayonetta", origin: "Bayonetta" },
  { id: 219, name: "2B", origin: "NieR:Automata" },
  { id: 220, name: "Sora", origin: "Kingdom Hearts" },
  { id: 221, name: "Commander Shepard", origin: "Mass Effect" },
  { id: 222, name: "Vault Boy", origin: "Fallout" },
  { id: 223, name: "Alduin", origin: "The Elder Scrolls V: Skyrim" },
  { id: 224, name: "Dovahkiin (Dragonborn)", origin: "The Elder Scrolls V: Skyrim" },
  { id: 225, name: "Handsome Jack", origin: "Borderlands" },
  { id: 226, name: "Claptrap", origin: "Borderlands" },
  { id: 227, name: "Tracer", origin: "Overwatch" },
  { id: 228, name: "Genji", origin: "Overwatch" },
  { id: 229, name: "Reaper", origin: "Overwatch" },
  { id: 230, name: "Jinx", origin: "League of Legends / Arcane" },
  { id: 231, name: "Vi", origin: "League of Legends / Arcane" },
  { id: 232, name: "Heihachi Mishima", origin: "Tekken" },
  { id: 233, name: "Kazuya Mishima", origin: "Tekken" },
  { id: 234, name: "Mickey Mouse", origin: "Disney" },
  { id: 235, name: "Donald Duck", origin: "Disney" },
  { id: 236, name: "Goofy", origin: "Disney" },
  { id: 237, name: "Scrooge McDuck", origin: "Disney" },
  { id: 238, name: "Maleficent", origin: "Sleeping Beauty" },
  { id: 239, name: "Ursula", origin: "The Little Mermaid" },
  { id: 240, name: "Ariel", origin: "The Little Mermaid" },
  { id: 241, name: "Aladdin", origin: "Aladdin" },
  { id: 242, name: "The Genie", origin: "Aladdin" },
  { id: 243, name: "Jafar", origin: "Aladdin" },
  { id: 244, name: "Simba", origin: "The Lion King" },
  { id: 245, name: "Mufasa", origin: "The Lion King" },
  { id: 246, name: "Scar", origin: "The Lion King" },
  { id: 247, name: "Timon & Pumbaa", origin: "The Lion King" },
  { id: 248, name: "Mulan", origin: "Mulan" },
  { id: 249, name: "Mushu", origin: "Mulan" },
  { id: 250, name: "Hercules", origin: "Hercules" },
  { id: 251, name: "Hades", origin: "Hercules" },
  { id: 252, name: "Stitch", origin: "Lilo & Stitch" },
  { id: 253, name: "Elsa", origin: "Frozen" },
  { id: 254, name: "Olaf", origin: "Frozen" },
  { id: 255, name: "Moana", origin: "Moana" },
  { id: 256, name: "Maui", origin: "Moana" },
  { id: 257, name: "Jack Skellington", origin: "The Nightmare Before Christmas" },
  { id: 258, name: "Cruella de Vil", origin: "101 Dalmatians" },
  { id: 259, name: "Captain Hook", origin: "Peter Pan" },
  { id: 260, name: "Peter Pan", origin: "Peter Pan" },
  { id: 261, name: "Tinker Bell", origin: "Peter Pan" },
  { id: 262, name: "Winnie the Pooh", origin: "Winnie the Pooh" },
  { id: 263, name: "Tigger", origin: "Winnie the Pooh" },
  { id: 264, name: "Eeyore", origin: "Winnie the Pooh" },
  { id: 265, name: "Woody", origin: "Toy Story" },
  { id: 266, name: "Buzz Lightyear", origin: "Toy Story" },
  { id: 267, name: "Mr. Incredible (Bob Parr)", origin: "The Incredibles" },
  { id: 268, name: "Edna Mode", origin: "The Incredibles" },
  { id: 269, name: "Syndrome", origin: "The Incredibles" },
  { id: 270, name: "Mike Wazowski", origin: "Monsters, Inc." },
  { id: 271, name: 'James P. "Sulley" Sullivan', origin: "Monsters, Inc." },
  { id: 272, name: "Lightning McQueen", origin: "Cars" },
  { id: 273, name: "Tow Mater", origin: "Cars" },
  { id: 274, name: "WALL-E", origin: "WALL-E" },
  { id: 275, name: "Remy", origin: "Ratatouille" },
  { id: 276, name: "Shrek", origin: "Shrek" },
  { id: 277, name: "Donkey", origin: "Shrek" },
  { id: 278, name: "Puss in Boots", origin: "Shrek" },
  { id: 279, name: "Lord Farquaad", origin: "Shrek" },
  { id: 280, name: "Po", origin: "Kung Fu Panda" },
  { id: 281, name: "Tai Lung", origin: "Kung Fu Panda" },
  { id: 282, name: "Hiccup", origin: "How to Train Your Dragon" },
  { id: 283, name: "Toothless", origin: "How to Train Your Dragon" },
  { id: 284, name: "Gru", origin: "Despicable Me" },
  { id: 285, name: "Minions (Kevin, Stuart, Bob)", origin: "Despicable Me" },
  { id: 286, name: "Megamind", origin: "Megamind" },
  { id: 287, name: "SpongeBob SquarePants", origin: "SpongeBob SquarePants" },
  { id: 288, name: "Patrick Star", origin: "SpongeBob SquarePants" },
  { id: 289, name: "Squidward Tentacles", origin: "SpongeBob SquarePants" },
  { id: 290, name: "Mr. Krabs", origin: "SpongeBob SquarePants" },
  { id: 291, name: "Plankton", origin: "SpongeBob SquarePants" },
  { id: 292, name: "Homer Simpson", origin: "The Simpsons" },
  { id: 293, name: "Bart Simpson", origin: "The Simpsons" },
  { id: 294, name: "Lisa Simpson", origin: "The Simpsons" },
  { id: 295, name: "Mr. Burns", origin: "The Simpsons" },
  { id: 296, name: "Ned Flanders", origin: "The Simpsons" },
  { id: 297, name: "Krusty the Clown", origin: "The Simpsons" },
  { id: 298, name: "Peter Griffin", origin: "Family Guy" },
  { id: 299, name: "Stewie Griffin", origin: "Family Guy" },
  { id: 300, name: "Brian Griffin", origin: "Family Guy" },
  { id: 301, name: "Glenn Quagmire", origin: "Family Guy" },
  { id: 302, name: "Eric Cartman", origin: "South Park" },
  { id: 303, name: "Kenny McCormick", origin: "South Park" },
  { id: 304, name: "Randy Marsh", origin: "South Park" },
  { id: 305, name: "Rick Sanchez", origin: "Rick and Morty" },
  { id: 306, name: "Morty Smith", origin: "Rick and Morty" },
  { id: 307, name: "Bender Bending Rodr\xEDguez", origin: "Futurama" },
  { id: 308, name: "Philip J. Fry", origin: "Futurama" },
  { id: 309, name: "Dr. Zoidberg", origin: "Futurama" },
  { id: 310, name: "BoJack Horseman", origin: "BoJack Horseman" },
  { id: 311, name: "Sterling Archer", origin: "Archer" },
  { id: 312, name: "Bob Belcher", origin: "Bob's Burgers" },
  { id: 313, name: "Hank Hill", origin: "King of the Hill" },
  { id: 314, name: "Bugs Bunny", origin: "Looney Tunes" },
  { id: 315, name: "Daffy Duck", origin: "Looney Tunes" },
  { id: 316, name: "Porky Pig", origin: "Looney Tunes" },
  { id: 317, name: "Wile E. Coyote", origin: "Looney Tunes" },
  { id: 318, name: "Road Runner", origin: "Looney Tunes" },
  { id: 319, name: "Marvin the Martian", origin: "Looney Tunes" },
  { id: 320, name: "Yosemite Sam", origin: "Looney Tunes" },
  { id: 321, name: "Tasmanian Devil (Taz)", origin: "Looney Tunes" },
  { id: 322, name: "Tom Cat", origin: "Tom and Jerry" },
  { id: 323, name: "Jerry Mouse", origin: "Tom and Jerry" },
  { id: 324, name: "Scooby-Doo", origin: "Scooby-Doo" },
  { id: 325, name: "Shaggy Rogers", origin: "Scooby-Doo" },
  { id: 326, name: "Fred Flintstone", origin: "The Flintstones" },
  { id: 327, name: "Popeye the Sailor", origin: "Popeye" },
  { id: 328, name: "Garfield", origin: "Garfield" },
  { id: 329, name: "Snoopy", origin: "Peanuts" },
  { id: 330, name: "Charlie Brown", origin: "Peanuts" },
  { id: 331, name: "Pink Panther", origin: "The Pink Panther" },
  { id: 332, name: "Aang", origin: "Avatar: The Last Airbender" },
  { id: 333, name: "Zuko", origin: "Avatar: The Last Airbender" },
  { id: 334, name: "Uncle Iroh", origin: "Avatar: The Last Airbender" },
  { id: 335, name: "Toph Beifong", origin: "Avatar: The Last Airbender" },
  { id: 336, name: "Samurai Jack", origin: "Samurai Jack" },
  { id: 337, name: "Aku", origin: "Samurai Jack" },
  { id: 338, name: "Ben Tennyson (Ben 10)", origin: "Ben 10" },
  { id: 339, name: "Dexter", origin: "Dexter's Laboratory" },
  { id: 340, name: "Mojo Jojo", origin: "The Powerpuff Girls" },
  { id: 341, name: "Courage", origin: "Courage the Cowardly Dog" },
  { id: 342, name: "Johnny Bravo", origin: "Johnny Bravo" },
  { id: 343, name: "Finn the Human", origin: "Adventure Time" },
  { id: 344, name: "Jake the Dog", origin: "Adventure Time" },
  { id: 345, name: "Ice King (Simon Petrikov)", origin: "Adventure Time" },
  { id: 346, name: "Bill Cipher", origin: "Gravity Falls" },
  { id: 347, name: "Grunkle Stan", origin: "Gravity Falls" },
  { id: 348, name: "Dr. Heinz Doofenshmirtz", origin: "Phineas and Ferb" },
  { id: 349, name: "Perry the Platypus", origin: "Phineas and Ferb" },
  { id: 350, name: "Cosmo & Wanda", origin: "The Fairly OddParents" },
  { id: 351, name: "Danny Phantom", origin: "Danny Phantom" },
  { id: 352, name: "Kim Possible", origin: "Kim Possible" },
  { id: 353, name: "Shego", origin: "Kim Possible" },
  { id: 354, name: "Walter White (Heisenberg)", origin: "Breaking Bad" },
  { id: 355, name: "Jesse Pinkman", origin: "Breaking Bad" },
  { id: 356, name: "Saul Goodman (Jimmy McGill)", origin: "Breaking Bad / Better Call Saul" },
  { id: 357, name: "Gus Fring", origin: "Breaking Bad" },
  { id: 358, name: "Mike Ehrmantraut", origin: "Breaking Bad" },
  { id: 359, name: "Tony Soprano", origin: "The Sopranos" },
  { id: 360, name: "Omar Little", origin: "The Wire" },
  { id: 361, name: "Jon Snow", origin: "Game of Thrones" },
  { id: 362, name: "Daenerys Targaryen", origin: "Game of Thrones" },
  { id: 363, name: "Tyrion Lannister", origin: "Game of Thrones" },
  { id: 364, name: "Cersei Lannister", origin: "Game of Thrones" },
  { id: 365, name: "Arya Stark", origin: "Game of Thrones" },
  { id: 366, name: "The Night King", origin: "Game of Thrones" },
  { id: 367, name: "Michael Scott", origin: "The Office" },
  { id: 368, name: "Dwight Schrute", origin: "The Office" },
  { id: 369, name: "Ron Swanson", origin: "Parks and Recreation" },
  { id: 370, name: "Sheldon Cooper", origin: "The Big Bang Theory" },
  { id: 371, name: "Joey Tribbiani", origin: "Friends" },
  { id: 372, name: "Cosmo Kramer", origin: "Seinfeld" },
  { id: 373, name: "George Costanza", origin: "Seinfeld" },
  { id: 374, name: "The Doctor", origin: "Doctor Who" },
  { id: 375, name: "Dalek", origin: "Doctor Who" },
  { id: 376, name: "Spock", origin: "Star Trek" },
  { id: 377, name: "Captain James T. Kirk", origin: "Star Trek" },
  { id: 378, name: "Captain Jean-Luc Picard", origin: "Star Trek" },
  { id: 379, name: "Eleven", origin: "Stranger Things" },
  { id: 380, name: "Vecna", origin: "Stranger Things" },
  { id: 381, name: "Wednesday Addams", origin: "The Addams Family" },
  { id: 382, name: "Dexter Morgan", origin: "Dexter" },
  { id: 383, name: "Gregory House", origin: "House, M.D." },
  { id: 384, name: "Thomas Shelby", origin: "Peaky Blinders" },
  { id: 385, name: "Ted Lasso", origin: "Ted Lasso" },
  { id: 386, name: "Mr. Bean", origin: "Mr. Bean" },
  { id: 387, name: "Kermit the Frog", origin: "The Muppets" },
  { id: 388, name: "Miss Piggy", origin: "The Muppets" },
  { id: 389, name: "Elmo", origin: "Sesame Street" },
  { id: 390, name: "Cookie Monster", origin: "Sesame Street" },
  { id: 391, name: "Big Bird", origin: "Sesame Street" },
  { id: 392, name: "The Terminator (T-800)", origin: "The Terminator" },
  { id: 393, name: "Sarah Connor", origin: "The Terminator" },
  { id: 394, name: "Ellen Ripley", origin: "Alien" },
  { id: 395, name: "Xenomorph", origin: "Alien" },
  { id: 396, name: "Predator (Yautja)", origin: "Predator" },
  { id: 397, name: "John Wick", origin: "John Wick" },
  { id: 398, name: "Neo", origin: "The Matrix" },
  { id: 399, name: "Agent Smith", origin: "The Matrix" },
  { id: 400, name: "Morpheus", origin: "The Matrix" },
  { id: 401, name: "Marty McFly", origin: "Back to the Future" },
  { id: 402, name: "Doc Brown", origin: "Back to the Future" },
  { id: 403, name: "Captain Jack Sparrow", origin: "Pirates of the Caribbean" },
  { id: 404, name: "Davy Jones", origin: "Pirates of the Caribbean" },
  { id: 405, name: "Forrest Gump", origin: "Forrest Gump" },
  { id: 406, name: "The Bride (Beatrix Kiddo)", origin: "Kill Bill" },
  { id: 407, name: "Tyler Durden", origin: "Fight Club" },
  { id: 408, name: "The Dude (Jeffrey Lebowski)", origin: "The Big Lebowski" },
  { id: 409, name: "Tony Montana", origin: "Scarface" },
  { id: 410, name: "Vito Corleone", origin: "The Godfather" },
  { id: 411, name: "Michael Corleone", origin: "The Godfather" },
  { id: 412, name: "Rocky Balboa", origin: "Rocky" },
  { id: 413, name: "John Rambo", origin: "Rambo" },
  { id: 414, name: "John McClane", origin: "Die Hard" },
  { id: 415, name: "Maximus Decimus Meridius", origin: "Gladiator" },
  { id: 416, name: "Hannibal Lecter", origin: "The Silence of the Lambs" },
  { id: 417, name: "Michael Myers", origin: "Halloween" },
  { id: 418, name: "Jason Voorhees", origin: "Friday the 13th" },
  { id: 419, name: "Freddy Krueger", origin: "A Nightmare on Elm Street" },
  { id: 420, name: "Ghostface", origin: "Scream" },
  { id: 421, name: "Pennywise", origin: "It" },
  { id: 422, name: "Chucky", origin: "Child's Play" },
  { id: 423, name: "Jigsaw (John Kramer)", origin: "Saw" },
  { id: 424, name: "Godzilla", origin: "Godzilla" },
  { id: 425, name: "King Kong", origin: "King Kong" },
  { id: 426, name: "Count Dracula", origin: "Dracula" },
  { id: 427, name: "Frankenstein's Monster", origin: "Frankenstein" },
  { id: 428, name: "Willy Wonka", origin: "Charlie and the Chocolate Factory" },
  { id: 429, name: "Katniss Everdeen", origin: "The Hunger Games" },
  { id: 430, name: "Paul Atreides", origin: "Dune" },
  { id: 431, name: "Ronald McDonald", origin: "McDonald's" },
  { id: 432, name: "Colonel Sanders", origin: "KFC" },
  { id: 433, name: "The Burger King", origin: "Burger King" },
  { id: 434, name: "Tony the Tiger", origin: "Kellogg's Frosted Flakes" },
  { id: 435, name: "Chester Cheetah", origin: "Cheetos" },
  { id: 436, name: "Mr. Clean", origin: "Mr. Clean" },
  { id: 437, name: "Kool-Aid Man", origin: "Kool-Aid" },
  { id: 438, name: "Pillsbury Doughboy", origin: "Pillsbury" },
  { id: 439, name: "Michelin Man (Bibendum)", origin: "Michelin" },
  { id: 440, name: "Chuck Norris", origin: "Celebrity / Pop Culture" },
  { id: 441, name: "Hulk Hogan", origin: "WWE / Pop Culture" },
  { id: 442, name: "John Cena", origin: "WWE / Pop Culture" },
  { id: 443, name: "Gordon Ramsay", origin: "Celebrity / Culinary TV" },
  { id: 444, name: "Dorothy Gale", origin: "The Wizard of Oz" },
  { id: 445, name: "The Tramp", origin: "Charlie Chaplin Films" },
  { id: 446, name: "Lucy Ricardo", origin: "I Love Lucy" },
  { id: 447, name: "Archie Bunker", origin: "All in the Family" },
  { id: 448, name: "Barbie", origin: "Mattel / Barbie" },
  { id: 449, name: "Scarlett O'Hara", origin: "Gone with the Wind" },
  { id: 450, name: "Tarzan", origin: "Tarzan of the Apes" },
  { id: 451, name: "Holden Caulfield", origin: "The Catcher in the Rye" },
  { id: 452, name: "Laurel and Hardy", origin: "Hal Roach Studios" },
  { id: 453, name: "Moe, Larry, and Curly", origin: "The Three Stooges" },
  { id: 454, name: "Norman Bates", origin: "Psycho" },
  { id: 455, name: "Charles Foster Kane", origin: "Citizen Kane" },
  { id: 456, name: "Rick Blaine", origin: "Casablanca" },
  { id: 457, name: "The Man With No Name", origin: "Dollars Trilogy" },
  { id: 458, name: "E.T.", origin: "E.T. the Extra-Terrestrial" },
  { id: 459, name: "Thomas the Tank Engine", origin: "The Railway Series / Thomas & Friends" },
  { id: 460, name: 'Arthur "Fonzie" Fonzarelli', origin: "Happy Days" },
  { id: 461, name: "Philip Marlowe", origin: "The Big Sleep" },
  { id: 462, name: "Jay Gatsby", origin: "The Great Gatsby" },
  { id: 463, name: "Lassie", origin: "Lassie Come-Home" },
  { id: 464, name: "Zorro", origin: "The Mark of Zorro" },
  { id: 465, name: "Mary Poppins", origin: "Mary Poppins" },
  { id: 466, name: "Holly Golightly", origin: "Breakfast at Tiffany's" },
  { id: 467, name: "The Grinch", origin: "How the Grinch Stole Christmas!" },
  { id: 468, name: "Sam Malone", origin: "Cheers" },
  { id: 469, name: "Frasier Crane", origin: "Cheers / Frasier" },
  { id: 470, name: "Jerry Seinfeld", origin: "Seinfeld" },
  { id: 471, name: "Jules Winnfield", origin: "Pulp Fiction" },
  { id: 472, name: "Ralph Kramden", origin: "The Honeymooners" },
  { id: 473, name: "Edward Scissorhands", origin: "Edward Scissorhands" },
  { id: 474, name: "Bambi", origin: "Bambi" },
  { id: 475, name: "Waldo (Wally)", origin: "Where's Waldo?" },
  { id: 476, name: "Buffy Summers", origin: "Buffy the Vampire Slayer" },
  { id: 477, name: "Ron Burgundy", origin: "Anchorman" },
  { id: 478, name: "Betty Boop", origin: "Fleischer Studios" },
  { id: 479, name: "Tom Joad", origin: "The Grapes of Wrath" },
  { id: 480, name: "Rooster Cogburn", origin: "True Grit" },
  { id: 481, name: "Santa Claus", origin: "Folklore / Pop Culture" },
  { id: 482, name: "Robin Hood", origin: "Folklore / Literature" },
  { id: 483, name: "Cinderella", origin: "Fairy Tale / Disney" },
  { id: 484, name: "Snow White", origin: "Fairy Tale / Disney" },
  { id: 485, name: "Pinocchio", origin: "The Adventures of Pinocchio / Disney" },
  { id: 486, name: "Alice", origin: "Alice's Adventures in Wonderland" },
  { id: 487, name: "Ebenezer Scrooge", origin: "A Christmas Carol" },
  { id: 488, name: "Huckleberry Finn", origin: "Adventures of Huckleberry Finn" },
  { id: 489, name: "Tom Sawyer", origin: "The Adventures of Tom Sawyer" },
  { id: 490, name: "Odysseus", origin: "The Odyssey" },
  { id: 491, name: "Romeo & Juliet", origin: "Romeo and Juliet" },
  { id: 492, name: "Prince Hamlet", origin: "Hamlet" },
  { id: 493, name: "Don Quixote", origin: "Don Quixote" },
  { id: 494, name: "Oliver Twist", origin: "Oliver Twist" },
  { id: 495, name: "Uncle Sam", origin: "Americana / Pop Culture" },
  { id: 496, name: "Paul Bunyan", origin: "American Folklore" },
  { id: 497, name: "Rip Van Winkle", origin: "Rip Van Winkle" },
  { id: 498, name: "Ichabod Crane", origin: "The Legend of Sleepy Hollow" },
  { id: 499, name: 'Dwayne "The Rock" Johnson', origin: "Actor / WWE" },
  { id: 500, name: "Johnny Depp", origin: "Actor" },
  { id: 501, name: "Leonardo DiCaprio", origin: "Actor" },
  { id: 502, name: "Brad Pitt", origin: "Actor" },
  { id: 503, name: "Tom Cruise", origin: "Actor" },
  { id: 504, name: "Robert Downey Jr.", origin: "Actor" },
  { id: 505, name: "Arnold Schwarzenegger", origin: "Actor / Politician" },
  { id: 506, name: "Sylvester Stallone", origin: "Actor" },
  { id: 507, name: "Keanu Reeves", origin: "Actor" },
  { id: 508, name: "Samuel L. Jackson", origin: "Actor" },
  { id: 509, name: "Morgan Freeman", origin: "Actor" },
  { id: 510, name: "Tom Hanks", origin: "Actor" },
  { id: 511, name: "Harrison Ford", origin: "Actor" },
  { id: 512, name: "Clint Eastwood", origin: "Actor / Director" },
  { id: 513, name: "Jack Nicholson", origin: "Actor" },
  { id: 514, name: "Al Pacino", origin: "Actor" },
  { id: 515, name: "Robert De Niro", origin: "Actor" },
  { id: 516, name: "Anthony Hopkins", origin: "Actor" },
  { id: 517, name: "Denzel Washington", origin: "Actor" },
  { id: 518, name: "Will Smith", origin: "Actor / Musician" },
  { id: 519, name: "Jim Carrey", origin: "Actor / Comedian" },
  { id: 520, name: "Robin Williams", origin: "Actor / Comedian" },
  { id: 521, name: "Jackie Chan", origin: "Actor / Martial Artist" },
  { id: 522, name: "Bruce Lee", origin: "Actor / Martial Artist" },
  { id: 523, name: "Marilyn Monroe", origin: "Actress / Pop Icon" },
  { id: 524, name: "Audrey Hepburn", origin: "Actress" },
  { id: 525, name: "Meryl Streep", origin: "Actress" },
  { id: 526, name: "Scarlett Johansson", origin: "Actress" },
  { id: 527, name: "Angelina Jolie", origin: "Actress" },
  { id: 528, name: "Margot Robbie", origin: "Actress" },
  { id: 529, name: "Jennifer Lawrence", origin: "Actress" },
  { id: 530, name: "Natalie Portman", origin: "Actress" },
  { id: 531, name: "Emma Stone", origin: "Actress" },
  { id: 532, name: "Zendaya", origin: "Actress" },
  { id: 533, name: "Ryan Reynolds", origin: "Actor" },
  { id: 534, name: "Hugh Jackman", origin: "Actor" },
  { id: 535, name: "Christian Bale", origin: "Actor" },
  { id: 536, name: "Cillian Murphy", origin: "Actor" },
  { id: 537, name: "Pedro Pascal", origin: "Actor" },
  { id: 538, name: "Timoth\xE9e Chalamet", origin: "Actor" },
  { id: 539, name: "Nicolas Cage", origin: "Actor" },
  { id: 540, name: "Danny DeVito", origin: "Actor" },
  { id: 541, name: "Jack Black", origin: "Actor / Musician" },
  { id: 542, name: "Willem Dafoe", origin: "Actor" },
  { id: 543, name: "Rowan Atkinson", origin: "Actor / Comedian" }
];

// server.ts
dotenv.config();
var app = express();
var PORT = Number(process.env.PORT) || 3e3;
app.use(express.json());
var aiClient = null;
function getAI() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  if (!aiClient) {
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build"
        }
      }
    });
  }
  return aiClient;
}
var commonalitiesList = Array.isArray(Commonalities_6c05b138_default) ? Commonalities_6c05b138_default : [];
var topCharactersList = Array.isArray(TopCharacters_b19eb45c_default) ? TopCharacters_b19eb45c_default : [];
if (commonalitiesList.length === 0) {
  try {
    const commPath = path.resolve(process.cwd(), "public/assets/aistudio/Commonalities_6c05b138.json");
    if (fs.existsSync(commPath)) {
      commonalitiesList = JSON.parse(fs.readFileSync(commPath, "utf-8"));
    }
  } catch (err) {
    console.error("Failed to load Commonalities JSON:", err);
  }
}
if (topCharactersList.length === 0) {
  try {
    const topCharsPath = path.resolve(process.cwd(), "public/assets/aistudio/TopCharacters_b19eb45c.json");
    if (fs.existsSync(topCharsPath)) {
      topCharactersList = JSON.parse(fs.readFileSync(topCharsPath, "utf-8"));
    }
  } catch (err) {
    console.error("Failed to load TopCharacters JSON:", err);
  }
}
if (commonalitiesList.length === 0) {
  commonalitiesList = [
    { id: 201, trait: "Both characters are from movies that grossed over a billion dollars.", breadth: "broad" },
    { id: 202, trait: "Both characters are smart.", breadth: "broad" },
    { id: 203, trait: "Both characters don't wear trousers.", breadth: "broad" },
    { id: 204, trait: "Both characters are royalty (kings, queens, princes, or princesses).", breadth: "broad" },
    { id: 205, trait: "Both characters are animals or animal-like creatures.", breadth: "broad" },
    { id: 208, trait: "Both characters are villains or bad guys.", breadth: "broad" },
    { id: 72, trait: "Both characters wear prominent glasses, spectacles, or goggles.", breadth: "broad" },
    { id: 73, trait: "Both characters wear an iconic hat that rarely comes off.", breadth: "broad" },
    { id: 71, trait: "Both characters are completely bald or lack head hair.", breadth: "broad" }
  ];
}
function formatThemeName(trait) {
  let name = trait.trim();
  if (/^Both characters\b/i.test(name)) {
    name = name.replace(/^Both characters\b/i, "All characters");
  } else if (!/^All characters\b/i.test(name)) {
    name = `All characters ${name.charAt(0).toLowerCase() + name.slice(1)}`;
  }
  return name.replace(/\.$/, "");
}
function shuffleArray(items) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
function findVerifiedCategoryForTrait(trait, commonalityId) {
  if (typeof commonalityId === "number" && !Number.isNaN(commonalityId)) {
    const byId = VERIFIED_CATEGORIES.find((cat) => cat.commonalityIds?.includes(commonalityId));
    if (byId) return byId;
  }
  const lower = trait.trim().toLowerCase();
  if (!lower) return null;
  for (const cat of VERIFIED_CATEGORIES) {
    if (cat.trait.toLowerCase() === lower || cat.name.toLowerCase() === lower || formatThemeName(cat.trait).toLowerCase() === lower) {
      return cat;
    }
  }
  for (const cat of VERIFIED_CATEGORIES) {
    if (cat.keywords.some((k) => {
      const escaped = k.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      return new RegExp(`\\b${escaped}\\b`, "i").test(lower);
    })) {
      return cat;
    }
  }
  return null;
}
function withTimeout(promise, timeoutMs) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`Gemini timeout after ${timeoutMs}ms`)), timeoutMs);
    promise.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      }
    );
  });
}
async function callGeminiSafe(ai, prompt, config = { responseMimeType: "application/json" }) {
  const modelConfigs = [
    { model: "gemini-3.5-flash-lite", thinkingLevel: ThinkingLevel.MINIMAL },
    { model: "gemini-3.8-flash", thinkingLevel: ThinkingLevel.LOW },
    { model: "gemini-3.1-flash-lite", thinkingLevel: ThinkingLevel.MINIMAL }
  ];
  for (const { model, thinkingLevel } of modelConfigs) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const response = await withTimeout(
          ai.models.generateContent({
            model,
            contents: prompt,
            config: {
              ...config,
              thinkingConfig: { thinkingLevel }
            }
          }),
          6500
        );
        const text = response.text?.trim();
        if (text) return text;
      } catch (err) {
        const msg = String(err?.message || "");
        const isTemporary = err?.status === 503 || err?.status === 429 || msg.includes("503") || msg.includes("high demand") || msg.includes("RESOURCE_EXHAUSTED");
        if (isTemporary && attempt === 0) {
          await new Promise((r) => setTimeout(r, 350 + Math.random() * 250));
          continue;
        }
        break;
      }
    }
  }
  return null;
}
var themeCache = /* @__PURE__ */ new Map();
var inFlightThemeGenerations = /* @__PURE__ */ new Map();
function buildMediaCacheKey(mediaTypes) {
  return [...mediaTypes].sort().join(",");
}
function getFilteredCharactersForCategory(cat, enabledMediaTypes) {
  if (!cat) return [];
  return cat.characters.filter((c) => isCharacterAllowedForMedia(c, enabledMediaTypes));
}
function isCommonalityAllowedForMedia(comm, verifiedCat, enabledMediaTypes) {
  const reqMedia = comm.requiredMedia || verifiedCat?.requiredMedia;
  if (reqMedia && reqMedia.length > 0) {
    const hasRequired = reqMedia.some((m) => enabledMediaTypes.includes(m));
    if (!hasRequired) return false;
  }
  return true;
}
function isCommonalityBroad(comm, verifiedCat) {
  if (comm.breadth) return comm.breadth === "broad";
  if (verifiedCat?.breadth) return verifiedCat.breadth === "broad";
  return false;
}
function buildMediaPromptConstraint(enabledMediaTypes) {
  if (enabledMediaTypes.length >= ALL_MEDIA_TYPES.length) {
    return "Draw from a wide variety of mainstream pop culture (movies, TV, animation, anime, video games, comics, books, history).";
  }
  const allowedLabels = enabledMediaTypes.map((m) => MEDIA_TYPE_LABELS[m]).join(", ");
  const excludedLabels = ALL_MEDIA_TYPES.filter((m) => !enabledMediaTypes.includes(m)).map((m) => MEDIA_TYPE_LABELS[m]).join(", ");
  return `ONLY include characters from these allowed media types: ${allowedLabels}. STRICTLY EXCLUDE any characters from: ${excludedLabels}.`;
}
async function generateRoundTheme(playerCount = 4, excludeIds = [], specificCommonalityId, specificTrait, rawMediaTypes) {
  const enabledMediaTypes = normalizeMediaTypes(rawMediaTypes);
  const mediaKey = buildMediaCacheKey(enabledMediaTypes);
  const safePlayerCount = Math.max(2, Math.min(30, Number(playerCount) || 4));
  const minVerifiedPool = Math.max(safePlayerCount + 2, 6);
  let selectedCommonality;
  if (specificCommonalityId) {
    const found = commonalitiesList.find((c) => c.id === specificCommonalityId);
    selectedCommonality = found || {
      id: specificCommonalityId,
      trait: specificTrait || "Both characters wear iconic accessories."
    };
  } else if (specificTrait) {
    const found = commonalitiesList.find((c) => c.trait.toLowerCase() === specificTrait.toLowerCase());
    selectedCommonality = found || { id: Date.now() % 1e4, trait: specificTrait };
  } else {
    const aiAvailable = Boolean(getAI());
    const requireBroad = safePlayerCount >= 5;
    const eligible = commonalitiesList.filter((c) => {
      const cat = findVerifiedCategoryForTrait(c.trait, c.id);
      if (!isCommonalityAllowedForMedia(c, cat, enabledMediaTypes)) return false;
      if (requireBroad && !isCommonalityBroad(c, cat)) return false;
      if (!aiAvailable) {
        if (!cat) return false;
        return getFilteredCharactersForCategory(cat, enabledMediaTypes).length >= safePlayerCount;
      }
      return true;
    });
    const candidatePool = eligible.filter((c) => !excludeIds.includes(c.id));
    const pool = candidatePool.length > 0 ? candidatePool : eligible.length > 0 ? eligible : commonalitiesList;
    selectedCommonality = pool[Math.floor(Math.random() * pool.length)];
  }
  const cacheKey = `comm-${selectedCommonality.id || selectedCommonality.trait}::${mediaKey}`;
  if (themeCache.has(cacheKey)) {
    const cached = themeCache.get(cacheKey);
    if (cached.characters.length >= Math.max(safePlayerCount, 4)) {
      const shuffledChars = shuffleArray(cached.characters);
      return {
        ...cached,
        id: `commonality-${selectedCommonality.id}-${Date.now()}`,
        characters: shuffledChars
      };
    }
  }
  const verifiedCat = findVerifiedCategoryForTrait(selectedCommonality.trait, selectedCommonality.id);
  const filteredVerifiedChars = getFilteredCharactersForCategory(verifiedCat, enabledMediaTypes);
  const themeName = formatThemeName(selectedCommonality.trait);
  if (verifiedCat && filteredVerifiedChars.length >= minVerifiedPool) {
    const verifiedChars = shuffleArray(filteredVerifiedChars).map((c) => ({
      name: c.name,
      origin: c.origin,
      wikiSlug: c.wikiSlug,
      hint: c.hint,
      mediaType: classifyCharacterMedia(c.name, c.origin, c.mediaType),
      imageUrl: `https://en.wikipedia.org/wiki/Special:FilePath/${encodeURIComponent(c.wikiSlug)}?width=400`
    }));
    const resultTheme = {
      id: `commonality-${selectedCommonality.id}-${Date.now()}`,
      commonalityId: selectedCommonality.id,
      name: themeName,
      characters: verifiedChars
    };
    themeCache.set(cacheKey, resultTheme);
    return resultTheme;
  }
  const existingGeneration = inFlightThemeGenerations.get(cacheKey);
  if (existingGeneration) {
    const shared = await existingGeneration;
    return {
      ...shared,
      id: `commonality-${selectedCommonality.id}-${Date.now()}`,
      characters: shuffleArray(shared.characters)
    };
  }
  const generationPromise = (async () => {
    const ai = getAI();
    if (ai) {
      const targetCount = Math.min(Math.max(safePlayerCount + 4, 10), 22);
      const verifiedExamples = filteredVerifiedChars.length > 0 ? `Examples: ${filteredVerifiedChars.slice(0, 4).map((c) => c.name).join(", ")}.
` : "";
      const mediaConstraint = buildMediaPromptConstraint(enabledMediaTypes);
      const prompt = `Party game "Jest Guessing" for ${safePlayerCount} players. Trait: "${selectedCommonality.trait}".
${verifiedExamples}${mediaConstraint}
List ${targetCount} famous, widely recognizable characters who STRICTLY and canonically have this exact trait. Never include obscure characters or characters from excluded media types.
Return ONLY JSON: {"characters":[{"name":"Character Name","origin":"Franchise or World"}]}`;
      const text = await callGeminiSafe(ai, prompt);
      if (text) {
        try {
          const cleaned = text.replace(/^\`\`\`json\s*/i, "").replace(/\`\`\`$/i, "").trim();
          const parsed = JSON.parse(cleaned);
          if (parsed.characters && Array.isArray(parsed.characters) && parsed.characters.length >= 2) {
            const seenNames = /* @__PURE__ */ new Set();
            const mergedChars = [];
            for (const c of filteredVerifiedChars) {
              seenNames.add(c.name.toLowerCase());
              mergedChars.push({
                name: c.name,
                origin: c.origin,
                wikiSlug: c.wikiSlug,
                hint: c.hint,
                mediaType: classifyCharacterMedia(c.name, c.origin, c.mediaType),
                imageUrl: `https://en.wikipedia.org/wiki/Special:FilePath/${encodeURIComponent(c.wikiSlug)}?width=400`
              });
            }
            for (const c of parsed.characters) {
              const name = String(c.name || "").trim();
              const origin = String(c.origin || "Pop Culture").trim();
              const lower = name.toLowerCase();
              if (!lower || seenNames.has(lower)) continue;
              if (!isCharacterAllowedForMedia({ name, origin }, enabledMediaTypes)) continue;
              seenNames.add(lower);
              const slug = c.wikiSlug || name.replace(/\s+/g, "_");
              mergedChars.push({
                name,
                origin,
                wikiSlug: slug,
                hint: c.hint || `Matches ${themeName}`,
                mediaType: classifyCharacterMedia(name, origin),
                imageUrl: `https://en.wikipedia.org/wiki/Special:FilePath/${encodeURIComponent(slug)}?width=400`
              });
            }
            if (mergedChars.length >= Math.min(safePlayerCount, 4)) {
              const resultTheme = {
                id: `commonality-${selectedCommonality.id}-${Date.now()}`,
                commonalityId: selectedCommonality.id,
                name: themeName,
                characters: shuffleArray(mergedChars)
              };
              themeCache.set(cacheKey, resultTheme);
              return resultTheme;
            }
          }
        } catch {
        }
      }
    }
    const exactHasEnough = filteredVerifiedChars.length >= Math.min(safePlayerCount, 2);
    let fallbackCat = verifiedCat || VERIFIED_CATEGORIES[0];
    let fallbackFiltered = filteredVerifiedChars;
    if (!exactHasEnough) {
      const compatibleCats = VERIFIED_CATEGORIES.map((cat) => ({
        cat,
        chars: getFilteredCharactersForCategory(cat, enabledMediaTypes)
      })).filter((entry) => entry.chars.length >= safePlayerCount).sort((a, b) => b.chars.length - a.chars.length);
      if (compatibleCats.length > 0) {
        const pickPool = compatibleCats.slice(0, Math.min(12, compatibleCats.length));
        const chosen = pickPool[Math.floor(Math.random() * pickPool.length)];
        fallbackCat = chosen.cat;
        fallbackFiltered = chosen.chars;
      } else {
        const bestAny = VERIFIED_CATEGORIES.map((cat) => ({
          cat,
          chars: getFilteredCharactersForCategory(cat, enabledMediaTypes)
        })).sort((a, b) => b.chars.length - a.chars.length)[0];
        if (bestAny && bestAny.chars.length > 0) {
          fallbackCat = bestAny.cat;
          fallbackFiltered = bestAny.chars;
        } else {
          fallbackCat = VERIFIED_CATEGORIES[0];
          fallbackFiltered = fallbackCat.characters;
        }
      }
    }
    const fallbackChars = shuffleArray(fallbackFiltered).map((c) => ({
      name: c.name,
      origin: c.origin,
      wikiSlug: c.wikiSlug,
      hint: c.hint,
      mediaType: classifyCharacterMedia(c.name, c.origin, c.mediaType),
      imageUrl: `https://en.wikipedia.org/wiki/Special:FilePath/${encodeURIComponent(c.wikiSlug)}?width=400`
    }));
    const fallbackCommonalityId = exactHasEnough ? selectedCommonality.id : fallbackCat.commonalityIds?.[0] ?? selectedCommonality.id;
    const fallbackResult = {
      id: `commonality-${fallbackCommonalityId}-${Date.now()}`,
      commonalityId: fallbackCommonalityId,
      name: exactHasEnough ? themeName : fallbackCat.name,
      characters: fallbackChars
    };
    if (exactHasEnough) {
      themeCache.set(cacheKey, fallbackResult);
    }
    return fallbackResult;
  })();
  inFlightThemeGenerations.set(cacheKey, generationPromise);
  try {
    return await generationPromise;
  } finally {
    inFlightThemeGenerations.delete(cacheKey);
  }
}
app.post("/api/round-theme", async (req, res) => {
  try {
    const {
      players = [],
      excludeCommonalityIds = [],
      specificCommonalityId,
      specificTrait,
      mediaTypes
    } = req.body || {};
    const count = Array.isArray(players) && players.length > 0 ? players.length : 4;
    const theme = await generateRoundTheme(
      count,
      excludeCommonalityIds,
      specificCommonalityId,
      specificTrait,
      mediaTypes
    );
    res.json(theme);
  } catch (err) {
    console.error("Error in /api/round-theme:", err);
    res.status(500).json({ error: "Failed to generate round theme" });
  }
});
function parseIdList(raw) {
  if (!raw) return [];
  return String(raw).split(",").map((s) => Number(s.trim())).filter((n) => Number.isFinite(n) && n > 0);
}
app.get("/api/candidate-commonalities", (req, res) => {
  try {
    const excludeIds = parseIdList(req.query.exclude);
    const recentIds = parseIdList(req.query.recent);
    const rawCount = Number(req.query.playerCount);
    const playerCount = Number.isFinite(rawCount) && rawCount >= 2 ? Math.min(30, Math.round(rawCount)) : 4;
    const enabledMediaTypes = normalizeMediaTypes(req.query.mediaTypes);
    const excludeSet = new Set(excludeIds);
    const recentSet = new Set(recentIds);
    const recentOrder = /* @__PURE__ */ new Map();
    recentIds.forEach((id, idx) => recentOrder.set(id, idx));
    const aiAvailable = Boolean(getAI());
    const minPreferredChars = Math.max(playerCount + 2, 6);
    const minHardChars = Math.max(playerCount, 4);
    const requireBroadOnly = playerCount >= 5;
    const buildEligible = (strictBuffer, broadOnly) => {
      const seenCatIds = /* @__PURE__ */ new Set();
      return commonalitiesList.filter((c) => {
        const cat = findVerifiedCategoryForTrait(c.trait, c.id);
        if (!isCommonalityAllowedForMedia(c, cat, enabledMediaTypes)) return false;
        if (broadOnly && !isCommonalityBroad(c, cat)) return false;
        if (!aiAvailable) {
          if (!cat || seenCatIds.has(cat.id)) return false;
          const matchingCount = getFilteredCharactersForCategory(cat, enabledMediaTypes).length;
          const needed = strictBuffer ? minPreferredChars : minHardChars;
          if (matchingCount < needed) return false;
          seenCatIds.add(cat.id);
          return true;
        }
        if (cat) {
          if (seenCatIds.has(cat.id)) return false;
          seenCatIds.add(cat.id);
        }
        return true;
      });
    };
    let eligibleCatalog = buildEligible(true, requireBroadOnly);
    if (eligibleCatalog.length < 3) {
      eligibleCatalog = buildEligible(false, requireBroadOnly);
    }
    if (eligibleCatalog.length < 3) {
      eligibleCatalog = buildEligible(false, false);
    }
    if (eligibleCatalog.length < 3) {
      eligibleCatalog = VERIFIED_CATEGORIES.map((cat) => ({
        comm: {
          id: cat.commonalityIds?.[0] ?? 9e3,
          trait: cat.trait,
          breadth: cat.breadth ?? "broad"
        },
        count: getFilteredCharactersForCategory(cat, enabledMediaTypes).length
      })).sort((a, b) => b.count - a.count).slice(0, 12).map((entry) => entry.comm);
    }
    const broadCatalog = eligibleCatalog.filter((c) => {
      const cat = findVerifiedCategoryForTrait(c.trait, c.id);
      return isCommonalityBroad(c, cat);
    });
    const pickFromCatalog = (catalog, limit, orderedCandidates2, pickedIds2, pickedVerifiedCatIds2) => {
      const freshPool = shuffleArray(
        catalog.filter((c) => !excludeSet.has(c.id) && !recentSet.has(c.id))
      );
      const unplayedRecentPool = catalog.filter((c) => !excludeSet.has(c.id) && recentSet.has(c.id)).sort((a, b) => (recentOrder.get(a.id) ?? 0) - (recentOrder.get(b.id) ?? 0));
      const immediateRecentSet = new Set(recentIds.slice(-6));
      const wrapFreshPool = shuffleArray(
        catalog.filter((c) => !immediateRecentSet.has(c.id))
      );
      const wrapFallbackPool = shuffleArray(catalog);
      const tryAddFrom = (list) => {
        for (const item of list) {
          if (orderedCandidates2.length >= limit) break;
          if (pickedIds2.has(item.id)) continue;
          const cat = findVerifiedCategoryForTrait(item.trait, item.id);
          if (cat && pickedVerifiedCatIds2.has(cat.id)) continue;
          pickedIds2.add(item.id);
          if (cat) pickedVerifiedCatIds2.add(cat.id);
          orderedCandidates2.push(item);
        }
      };
      tryAddFrom(freshPool);
      tryAddFrom(unplayedRecentPool);
      tryAddFrom(wrapFreshPool);
      tryAddFrom(wrapFallbackPool);
    };
    const orderedCandidates = [];
    const pickedIds = /* @__PURE__ */ new Set();
    const pickedVerifiedCatIds = /* @__PURE__ */ new Set();
    const broadSlots = requireBroadOnly ? 3 : 2;
    if (broadCatalog.length > 0) {
      pickFromCatalog(broadCatalog, broadSlots, orderedCandidates, pickedIds, pickedVerifiedCatIds);
    }
    pickFromCatalog(eligibleCatalog, 3, orderedCandidates, pickedIds, pickedVerifiedCatIds);
    const candidates = shuffleArray(orderedCandidates.slice(0, 3)).map((c) => {
      const cat = findVerifiedCategoryForTrait(c.trait, c.id);
      return {
        id: c.id,
        trait: c.trait,
        formattedName: formatThemeName(c.trait),
        breadth: isCommonalityBroad(c, cat) ? "broad" : "medium"
      };
    });
    res.json({
      candidates,
      catalogSize: eligibleCatalog.length
    });
  } catch (err) {
    console.error("Error in /api/candidate-commonalities:", err);
    res.status(500).json({ error: "Failed to fetch candidate commonalities" });
  }
});
app.post("/api/reroll-character", async (req, res) => {
  try {
    const {
      trait = "",
      commonalityId,
      excludeSlugs = [],
      excludeNames = [],
      mediaTypes
    } = req.body || {};
    const enabledMediaTypes = normalizeMediaTypes(mediaTypes);
    const excludeSet = /* @__PURE__ */ new Set([
      ...excludeSlugs.map((s) => String(s).toLowerCase()),
      ...excludeNames.map((n) => String(n).toLowerCase())
    ]);
    const cat = findVerifiedCategoryForTrait(
      trait,
      typeof commonalityId === "number" ? commonalityId : void 0
    );
    if (cat) {
      const candidates = getFilteredCharactersForCategory(cat, enabledMediaTypes).filter(
        (c) => !excludeSet.has(c.wikiSlug.toLowerCase()) && !excludeSet.has(c.name.toLowerCase())
      );
      if (candidates.length > 0) {
        const pick = candidates[Math.floor(Math.random() * candidates.length)];
        return res.json({
          character: {
            ...pick,
            mediaType: classifyCharacterMedia(pick.name, pick.origin, pick.mediaType),
            imageUrl: `https://en.wikipedia.org/wiki/Special:FilePath/${encodeURIComponent(pick.wikiSlug)}?width=400`
          }
        });
      }
    }
    const ai = getAI();
    if (ai) {
      const mediaConstraint = buildMediaPromptConstraint(enabledMediaTypes);
      const prompt = `Party game "Jest Guessing". Trait: "${trait}".
${mediaConstraint}
Give ONE famous, recognizable character who STRICTLY has this trait and is NOT in: ${Array.from(excludeSet).slice(0, 50).join(", ")}.
Return ONLY JSON: {"name":"Character Name","origin":"Franchise or World"}`;
      const text = await callGeminiSafe(ai, prompt);
      if (text) {
        try {
          const cleaned = text.replace(/^\`\`\`json\s*/i, "").replace(/\`\`\`$/i, "").trim();
          const parsed = JSON.parse(cleaned);
          const name = String(parsed.name || "").trim();
          const origin = String(parsed.origin || "Pop Culture").trim();
          if (name && !excludeSet.has(name.toLowerCase()) && isCharacterAllowedForMedia({ name, origin }, enabledMediaTypes)) {
            const slug = parsed.wikiSlug || name.replace(/\s+/g, "_");
            return res.json({
              character: {
                name,
                origin,
                wikiSlug: slug,
                hint: parsed.hint || `Matches ${trait}`,
                mediaType: classifyCharacterMedia(name, origin),
                imageUrl: `https://en.wikipedia.org/wiki/Special:FilePath/${encodeURIComponent(slug)}?width=400`
              }
            });
          }
        } catch {
        }
      }
    }
    const fallbackCand = topCharactersList.find(
      (c) => !excludeSet.has(c.name.toLowerCase()) && isCharacterAllowedForMedia({ name: c.name, origin: c.origin }, enabledMediaTypes)
    );
    if (fallbackCand) {
      return res.json({
        character: {
          name: fallbackCand.name,
          origin: fallbackCand.origin,
          wikiSlug: fallbackCand.name.replace(/\s+/g, "_"),
          hint: `Famous figure from ${fallbackCand.origin}`,
          mediaType: classifyCharacterMedia(fallbackCand.name, fallbackCand.origin),
          imageUrl: `https://en.wikipedia.org/wiki/Special:FilePath/${encodeURIComponent(fallbackCand.name.replace(/\s+/g, "_"))}?width=400`
        }
      });
    }
    res.status(404).json({ error: "No more unique characters found for this trait" });
  } catch (err) {
    console.error("Error in /api/reroll-character:", err);
    res.status(500).json({ error: "Failed to reroll character" });
  }
});
app.get("/api/fresh-themes", async (_req, res) => {
  try {
    const theme = await generateRoundTheme(4);
    res.json([theme]);
  } catch (err) {
    console.error("Error in /api/fresh-themes:", err);
    res.status(500).json({ error: "Failed to generate theme" });
  }
});
app.get("/api/commonalities", (_req, res) => {
  res.json(commonalitiesList);
});
app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    commonalitiesCount: commonalitiesList.length,
    knownCharactersCount: topCharactersList.length
  });
});
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}
if (!process.env.VERCEL) {
  startServer();
}
var server_default = app;
export {
  server_default as default
};
