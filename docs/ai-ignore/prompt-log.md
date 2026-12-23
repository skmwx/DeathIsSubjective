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
Propose 3 possible next steps to expand the game, favoring depth of mechanics rather than content breadth.

Write the proposals into \agent-comm\expansion-proposal-01.md

# 003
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