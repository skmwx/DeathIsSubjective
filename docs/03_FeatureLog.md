# 001
Added more locations.

Made locations into a graph instead of a list, allowing player to navigate the world instead of having access to everything at once.

Replaced a fixed list of possible loot with loot tables, replaced a fixed list of mobs with mob lists.

# 002
Locations start at depth 1 and have their own depth limits. Venture deeper for tougher enemies and better rewards, then return to depth 1 to travel to a neighboring location.

Explore for a chance to find gold and loot, run into an encounter, or come up empty. Fight still starts an encounter immediately.

# 003
The Magic Guild opens in Greyhollow. Pay to join as an Associate, then report completed guild quests for gold, XP, and standing. With enough standing and gold, advance to Apprentice and then Adept to buy Ember Lance and Starfall. Other factions can define their own locations, ranks, fees, quests, and rank-based benefits using the same membership system.

# 004
Rime Shard and Veilfire are no longer known from the start. The Magic Guild now sells Rime Shard to Associates and Veilfire to Apprentices. Starting spells are Cinder Spark and Mending Light.

# 005
Follow Siltglass Causeway from Mourningwood to Saltmere, a harbor city with an inn and a merchant. Explore Blacktide Vaults from Saltmere or Witchthorn Barrow for tougher encounters and a chance to find the Tideglass Pendant.

# 006
Taverns open in Greyhollow and Saltmere. Each has a notice board of generated quests that stays the same while you are in the city and is replaced once you leave. Pre-written quests from the watch and the Magic Guild remain.

Quests come in several types: explore a location to a given depth, search a location for an ingredient (at the risk of an encounter), kill a number of a specific mob, defeat an Alpha, Ancient or Epic boss, or carry a parcel to or from a contact in another city. Searching, facing a boss and meeting a contact appear as actions at the right location. Generated quests can be abandoned from the journal.

The generator takes a level, a reward adjustment and a difficulty adjustment, the last two from -3 to +3. Difficulty changes distance, quantity and enemy level; reward changes gold and XP by 20% per step. Tavern offers are configured in src/content/taverns.ts, quest texts, ingredients, parcels and boss ranks in src/content/quests.ts, and the formulas' constants in questTuning in src/game/rules.ts.
