# 000
Sol 6.2 High

Please make an initial version of a game based on the documents in \docs
Make a few weapons, a few locations, a few opponents, and a shop.

# 001
Sol 6.2 High

Add a new entity for loot table, have each location have a loot table.

Add a few more locations and make locations a graph: it should not be possible to access everything from anywhere, the player should be in location A to or location B to access location C.

Similar as there a loot tables associated with location, make mob lists associated with location.

# 002 
Sol 6.2 High
Propose 3 possible next steps to expand the game, favoring depth of mechanics rather than content breadth.

Write the proposals into \agent-comm\expansion-proposal-01.md

# 003
Sol 6.2 High
Expand what the player can do in a location.

First, venturing deeper. When the player enters, they are at depth 1. They can choose to return, or to go deeper, increasing the risk and increasing the reward. Different locations should have different maximum depth. Player can also choose to return to previous depth.

Second, player can explore. Exploring has a chance of an encounter, and a chance to locate some treasure.

Let's leave the current ability of searching for encounter, which allows player to jump directly into combat.

As a result, while in a location the player will have a choice between:
1. Fight
2. Search with a risk to end up in a fight
3. Increase risk and reward (up to a maximum).
4. Decrease risk and reward down to a minimum, enabling return to a previous location or a city.

After you've implemented these features, please add a short description to the docs\03_FeatureLog.md.

# 004
Sol 6.2 High
Introduce Magic Guild in the city.

1. There is a price to join
2. After joining, the guild offers the player quests which, in addition to normal rewards, increase player's standing with the Guild.
3. Once the player has accumulated enough standing, they can pay a fee to be promoted to the next rank (Associate->Apprentice->...)
4. Magic guild sells higher level spells which have certain rank as a requirement

This is a first faction of many, so make it in such a way that it's possible to add more. Other factions will have different benefits with the standing increase, but the main cycle for them will be similar: pay to join, do quests to gain standing, pay to get promoted, higher rank unlocks benefits.

After you've implemented these features, please add a short description to the docs\03_FeatureLog.md.

# 005
Sonnet 5.5 Medium

Currently, the player starts with 4 spells. Remove the two spells of higher levels from the initial list, and make them to be sold at the Magic Guild instead.

# 006
Sol 6.2 High

Add mapping functionality.
Each location starts unexplored, and becomes explored once the player visits it.
Create a map button that shows the graph of explored locations.

# 007 
Sol 6.2 High

Add 3 more locations to the game, one of them being a second city.

# 008 (future)
Opus 5.6 High

Expand the questing system.
Let's keep some pre-generated quests, and make a system that can generate quests procedurally. 

Quests can be of different types (make it in such a way that new types can be added in the future):
1. Explore a specific location (including depth). Requires the player to just go there.
2. Collect ingridient (like a herb or a stone) in a location. Requires going there and searching for said ingridient until the needed quantity is accumulated. Searching risks an encounter with a mob.
3. Kill N specific mobs.
4. Kill boss mob in a location; should be like a normal mob, only stronger, with some qualifier like Alpha or Ancient or Epic.
5. Deliver a message or a small item to or from a contact in another city.

The generator should take the following parameters:
- level, which is the expected player's level for the quest (the quests are not locked and player is free to take too easy or too difficult one)
- reward adjustment from -3 to +3, default 0. Makes the reward for the quest higher or lower, with 0 keeping it default.
- difficulty adjustment from -3 to +3, default 0. Makes the difficulty of the quest (distance to travel, number of items or mobs, level of mobs or bosses) higher or lower, with 0 keeping it default.

Quests should regenerate once player leaves the city, they should remain the same as long as the player is in it.

Add one new quest giving locations to the city: the tavern, which should have only procedurally generated quests.