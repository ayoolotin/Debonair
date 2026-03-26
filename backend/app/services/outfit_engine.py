from typing import List, Tuple, Optional
from itertools import combinations
from app.models import WardrobeItem
from app.utils import color_distance
from app.config import settings
import logging
import json

logger = logging.getLogger(__name__)


class OutfitEngine:
    """Rule-based outfit generation engine."""
    
    def __init__(self):
        """Initialize the outfit engine."""
        self.color_threshold = settings.color_harmony_threshold
        self.min_outfits = settings.min_outfits
        self.max_outfits = settings.max_outfits
    
    def generate_outfits(
        self,
        query_item: WardrobeItem,
        all_items: List[WardrobeItem]
    ) -> List[Tuple[List[WardrobeItem], List[str], float]]:
        """
        Generate outfit suggestions for a query item.
        
        Args:
            query_item: The item to build outfits around
            all_items: All available wardrobe items
        
        Returns:
            List of tuples: (outfit_items, rule_tags, score)
        """
        logger.info(f"Generating outfits for {query_item.name} ({query_item.category})")
        
        # Filter out the query item from available items
        available_items = [item for item in all_items if item.id != query_item.id]
        
        # Generate outfit combinations based on query item category
        combinations_list = self._generate_combinations(query_item, available_items)
        
        # Score and rank combinations
        scored_outfits = []
        seen_outfits = set()
        
        for combo in combinations_list:
            score, rule_tags = self._score_outfit(combo)
            if score > 0:  # Only include valid outfits
                # Deduplicate by sorting item IDs
                outfit_signature = tuple(sorted(item.id for item in combo))
                if outfit_signature not in seen_outfits:
                    seen_outfits.add(outfit_signature)
                    scored_outfits.append((combo, rule_tags, score))
        
        # Sort by score (descending)
        scored_outfits.sort(key=lambda x: x[2], reverse=True)
        
        # Return top outfits
        result = scored_outfits[:self.max_outfits]
        
        logger.info(f"Generated {len(result)} outfits")
        return result
    
    def _generate_combinations(
        self,
        query_item: WardrobeItem,
        available_items: List[WardrobeItem]
    ) -> List[List[WardrobeItem]]:
        """
        Generate outfit combinations.

        Strict mode: top + bottom mandatory (+ optional outer/shoes).
        Relaxed fallback: used when the wardrobe lacks the complementary
        category (e.g. all items are 'top' because the YOLO model couldn't
        distinguish clothing types).  In that case we pair the query item
        with up to max_outfits arbitrary neighbours.
        """
        tops    = [i for i in available_items if i.category == 'top']
        bottoms = [i for i in available_items if i.category == 'bottom']
        dresses = [i for i in available_items if i.category == 'dress']
        outers  = [i for i in available_items if i.category == 'outer']
        shoes   = [i for i in available_items if i.category == 'shoes']

        combinations_list = []

        if query_item.category == 'top':
            for bottom in bottoms:
                combo = [query_item, bottom]
                combinations_list.append(combo.copy())
                for outer in outers:
                    combinations_list.append(combo + [outer])
                for o1, o2 in combinations(outers, 2):
                    combinations_list.append(combo + [o1, o2])
                for shoe in shoes[:3]:
                    combinations_list.append(combo + [shoe])
                for outer in outers:
                    for shoe in shoes[:2]:
                        combinations_list.append(combo + [outer, shoe])
                for o1, o2 in combinations(outers[:2], 2):
                    for shoe in shoes[:2]:
                        combinations_list.append(combo + [o1, o2, shoe])

        elif query_item.category == 'bottom':
            for top in tops:
                combo = [top, query_item]
                combinations_list.append(combo.copy())
                for outer in outers:
                    combinations_list.append(combo + [outer])
                for o1, o2 in combinations(outers, 2):
                    combinations_list.append(combo + [o1, o2])
                for shoe in shoes[:3]:
                    combinations_list.append(combo + [shoe])
                for outer in outers:
                    for shoe in shoes[:2]:
                        combinations_list.append(combo + [outer, shoe])
                for o1, o2 in combinations(outers[:2], 2):
                    for shoe in shoes[:2]:
                        combinations_list.append(combo + [o1, o2, shoe])

        elif query_item.category == 'dress':
            # Dresses are paired with outers array and shoes array
            combo = [query_item]
            combinations_list.append(combo.copy())
            for outer in outers:
                combinations_list.append(combo + [outer])
            for o1, o2 in combinations(outers, 2):
                combinations_list.append(combo + [o1, o2])
            for shoe in shoes[:3]:
                combinations_list.append(combo + [shoe])
            for outer in outers:
                for shoe in shoes[:2]:
                    combinations_list.append(combo + [outer, shoe])
            for o1, o2 in combinations(outers[:2], 2):
                for shoe in shoes[:2]:
                    combinations_list.append(combo + [o1, o2, shoe])

        elif query_item.category == 'outer':
            for top in tops:
                for bottom in bottoms:
                    combo = [top, bottom, query_item]
                    combinations_list.append(combo.copy())
                    for shoe in shoes[:2]:
                        combinations_list.append(combo + [shoe])
                    for other_outer in outers[:3]:
                        combinations_list.append(combo + [other_outer])
                        for shoe in shoes[:2]:
                            combinations_list.append(combo + [other_outer, shoe])
            for dress in dresses:
                combo = [dress, query_item]
                combinations_list.append(combo.copy())
                for shoe in shoes[:2]:
                    combinations_list.append(combo + [shoe])
                for other_outer in outers[:3]:
                    combinations_list.append(combo + [other_outer])
                    for shoe in shoes[:2]:
                        combinations_list.append(combo + [other_outer, shoe])

        elif query_item.category == 'shoes':
            for top in tops:
                for bottom in bottoms:
                    combo = [top, bottom, query_item]
                    combinations_list.append(combo.copy())
                    for outer in outers[:2]:
                        combinations_list.append(combo + [outer])
                    for o1, o2 in combinations(outers[:2], 2):
                        combinations_list.append(combo + [o1, o2])
            for dress in dresses:
                combo = [dress, query_item]
                combinations_list.append(combo.copy())
                for outer in outers[:2]:
                    combinations_list.append(combo + [outer])
                for o1, o2 in combinations(outers[:2], 2):
                    combinations_list.append(combo + [o1, o2])

        # ── Relaxed fallback ─────────────────────────────────────────────────
        # Used when strict top+bottom rules couldn't be met (e.g. wardrobe
        # has only tops). We still NEVER pair an item with another item of
        # the same category — a top must go with a bottom/outer/shoes/dress.
        if not combinations_list:
            logger.warning(
                f"Strict rules produced 0 outfits for category '{query_item.category}'. "
                "Falling back to cross-category relaxed generation."
            )

            # Group available items by category (excluding query item's own category and incompatible types based on dress exclusion)
            by_cat: dict[str, list] = {}
            for item in available_items:
                if item.category != query_item.category:
                    if query_item.category == 'dress' and item.category in ('top', 'bottom'):
                        continue # Skip tops and bottoms for dresses
                    if item.category == 'dress' and query_item.category in ('top', 'bottom'):
                        continue # Skip dresses for tops and bottoms
                    by_cat.setdefault(item.category, []).append(item)

            # Complementary priority map: what do we ideally pair with each category?
            COMPLEMENT_PRIORITY: dict[str, list[str]] = {
                'top':    ['bottom', 'outer', 'shoes'],
                'bottom': ['top', 'outer', 'shoes'],
                'outer':  ['top', 'bottom', 'dress', 'shoes'],
                'dress':  ['outer', 'shoes'],
                'shoes':  ['top', 'bottom', 'dress', 'outer'],
            }
            priority = COMPLEMENT_PRIORITY.get(query_item.category, list(by_cat.keys()))

            # Build pairs/triples with cross-category partners
            partners: list = []
            for cat in priority:
                partners.extend(by_cat.get(cat, []))

            if not partners:
                # Absolute last resort: nothing useful found — return empty
                logger.error("No cross-category items found; cannot generate any outfits.")
            else:
                # Pairs: query_item + one partner
                for partner in partners[:self.max_outfits * 2]:
                    combinations_list.append([query_item, partner])

                # Triples: query_item + two different-category partners
                for i, a in enumerate(partners):
                    for b in partners[i + 1:]:
                        if a.category != b.category:   # enforce diversity in triple
                            combinations_list.append([query_item, a, b])
                        if len(combinations_list) >= self.max_outfits * 6:
                            break
                    if len(combinations_list) >= self.max_outfits * 6:
                        break
        # ─────────────────────────────────────────────────────────────────────


        logger.info(f"Generated {len(combinations_list)} raw combinations")
        return combinations_list
    
    def _score_outfit(
        self,
        outfit_items: List[WardrobeItem]
    ) -> Tuple[float, List[str]]:
        """
        Score an outfit based on color harmony and rules.
        
        Returns:
            Tuple of (score, rule_tags)
        """
        rule_tags = []
        score = 100.0  # Start with perfect score

        # Check rules
        categories = [item.category for item in outfit_items]

        # Count frequency of each category
        cat_counts = {}
        for c in categories:
            cat_counts[c] = cat_counts.get(c, 0) + 1

        # Hard rule: ban duplicate categories, except allow up to 2 outerwear pieces
        outer_count = cat_counts.get('outer', 0)
        for c, count in cat_counts.items():
            if c == 'outer':
                if count > 2:
                    return 0.0, ["too_many_outers"]
            else:
                if count > 1:
                    return 0.0, [f"duplicate_category_{c}"]

        has_top    = 'top' in categories
        has_bottom = 'bottom' in categories or 'dress' in categories

        # Mandatory base layers when using 2 outerwear items
        if outer_count == 2 and not ('top' in categories and 'bottom' in categories):
            return 0.0, ["missing_base_layers_for_multiple_outers"]

        # Soft rule: preferred but not blocking (relaxed fallback outfits won't have both)
        if not (has_top and has_bottom):
            rule_tags.append("relaxed")
            score = 40.0  # Start lower so strict outfits rank higher
        
        if outer_count >= 1:
            rule_tags.append("layered")
        
        # Calculate color harmony
        colors = [item.color_hex for item in outfit_items]
        avg_distance = self._calculate_color_harmony(colors)
        
        if avg_distance < self.color_threshold:
            rule_tags.append("harmonious")
            # Bonus for good color harmony
            harmony_score = (self.color_threshold - avg_distance) / self.color_threshold * 50
            score += harmony_score
        else:
            rule_tags.append("contrasting")
            # Penalty for poor color harmony
            penalty = (avg_distance - self.color_threshold) / 100
            score -= min(penalty, 30)  # Cap penalty at 30 points
        
        # Diversity bonus (prefer different items)
        unique_items = len(set(item.id for item in outfit_items))
        if unique_items == len(outfit_items):
            score += 10
            rule_tags.append("diverse")
        
        # Completeness bonus
        if len(outfit_items) >= 4:
            score += 15
            rule_tags.append("complete")
        
        return max(score, 0), rule_tags
    
    def _calculate_color_harmony(self, colors: List[str]) -> float:
        """
        Calculate average color distance between all pairs.
        Lower values indicate better harmony.
        """
        if len(colors) < 2:
            return 0.0
        
        total_distance = 0.0
        pair_count = 0
        
        for i in range(len(colors)):
            for j in range(i + 1, len(colors)):
                total_distance += color_distance(colors[i], colors[j])
                pair_count += 1
        
        return total_distance / pair_count if pair_count > 0 else 0.0
    
    # Map hex colours to approximate readable colour names
    _COLOUR_NAMES = [
        ((0,   0,   0),   "black"),
        ((255, 255, 255),  "white"),
        ((128, 128, 128),  "grey"),
        ((192, 192, 192),  "light grey"),
        ((64,  64,  64),   "dark grey"),
        ((139, 0,   0),    "dark red"),
        ((255, 0,   0),    "red"),
        ((255, 99,  71),   "tomato red"),
        ((255, 165, 0),    "orange"),
        ((255, 215, 0),    "gold"),
        ((255, 255, 0),    "yellow"),
        ((154, 205, 50),   "yellow-green"),
        ((0,   128, 0),    "green"),
        ((0,   255, 0),    "bright green"),
        ((0,   128, 128),  "teal"),
        ((0,   0,   128),  "navy"),
        ((0,   0,   255),  "blue"),
        ((100, 149, 237),  "cornflower blue"),
        ((135, 206, 235),  "sky blue"),
        ((75,  0,   130),  "indigo"),
        ((128, 0,   128),  "purple"),
        ((255, 20,  147),  "deep pink"),
        ((255, 182, 193),  "light pink"),
        ((210, 180, 140),  "tan"),
        ((139, 69,  19),   "brown"),
        ((245, 245, 220),  "beige"),
        ((255, 228, 196),  "bisque"),
        ((64,  224, 208),  "turquoise"),
        ((0,   206, 209),  "dark turquoise"),
        ((176, 196, 222),  "steel blue"),
        ((112, 128, 144),  "slate grey"),
    ]

    _CATEGORY_LABELS = {
        "top":    "top",
        "bottom": "bottom",
        "outer":  "jacket",
        "shoes":  "shoes",
        "dress":  "dress",
    }

    def _hex_to_rgb(self, hex_colour: str) -> tuple:
        """Convert a hex colour string to an (R, G, B) tuple."""
        hex_colour = hex_colour.lstrip("#")
        if len(hex_colour) == 3:
            hex_colour = "".join(c * 2 for c in hex_colour)
        try:
            return tuple(int(hex_colour[i:i+2], 16) for i in (0, 2, 4))
        except (ValueError, IndexError):
            return (128, 128, 128)

    def _closest_colour_name(self, hex_colour: str) -> str:
        """Return the human-readable name of the closest known colour."""
        r, g, b = self._hex_to_rgb(hex_colour)
        best_name = "coloured"
        best_dist = float("inf")
        for (cr, cg, cb), name in self._COLOUR_NAMES:
            dist = (r - cr) ** 2 + (g - cg) ** 2 + (b - cb) ** 2
            if dist < best_dist:
                best_dist = dist
                best_name = name
        return best_name

    def generate_outfit_description(
        self,
        outfit_items: List[WardrobeItem],
        rule_tags: List[str]
    ) -> str:
        """Generate a detailed, human-readable description for an outfit."""
        if not outfit_items:
            return "An outfit combination."

        # ── Build per-item phrases ────────────────────────────────
        item_phrases = []
        for item in outfit_items:
            colour = self._closest_colour_name(item.color_hex)
            # Prefer the specific sub-category (e.g. "t-shirt") over the
            # generic category label (e.g. "top")
            if getattr(item, "sub_category", None):
                type_label = item.sub_category
            else:
                type_label = self._CATEGORY_LABELS.get(item.category.lower(), item.category.lower())
            # e.g. "a navy t-shirt ('Linen Shirt')"
            item_phrases.append(f"a {colour} {type_label} ('{item.name}')")

        # ── Build the item list sentence ───────────────────────────
        if len(item_phrases) == 1:
            item_sentence = item_phrases[0]
        elif len(item_phrases) == 2:
            item_sentence = f"{item_phrases[0]} paired with {item_phrases[1]}"
        else:
            item_sentence = (
                ", ".join(item_phrases[:-1])
                + f", and {item_phrases[-1]}"
            )

        # ── Colour-harmony clause ─────────────────────────────────
        if "harmonious" in rule_tags:
            harmony_clause = "The colours blend harmoniously for a cohesive look."
        elif "contrasting" in rule_tags:
            harmony_clause = "The colours create a bold, eye-catching contrast."
        else:
            harmony_clause = ""

        # ── Style / structure vibe ─────────────────────────────────
        vibe_parts = []
        if "layered" in rule_tags:
            vibe_parts.append("layered")
        if "complete" in rule_tags:
            vibe_parts.append("complete")
        if "relaxed" in rule_tags:
            vibe_parts.append("relaxed")

        if vibe_parts:
            vibe_clause = f"A {', '.join(vibe_parts)} outfit."
        else:
            vibe_clause = "A stylish combination."

        # ── Assemble final description ─────────────────────────────
        parts = [f"This outfit features {item_sentence}."]
        if harmony_clause:
            parts.append(harmony_clause)
        parts.append(vibe_clause)

        return " ".join(parts)

    def generate_outfit_title(
        self,
        outfit_items: List[WardrobeItem],
        rule_tags: List[str]
    ) -> str:
        """Generate a short title for an outfit."""
        if not outfit_items:
            return "Outfit Combination"
        
        # Find the primary item (outer if exists, else dress, else top, else bottom)
        categories = {item.category: item for item in outfit_items}
        
        primary_item = None
        if 'outer' in categories:
            primary_item = categories['outer']
        elif 'dress' in categories:
            primary_item = categories['dress']
        elif 'top' in categories:
            primary_item = categories['top']
        elif 'bottom' in categories:
            primary_item = categories['bottom']
        else:
            primary_item = outfit_items[0]
            
        colour = self._closest_colour_name(primary_item.color_hex).title()
        
        if getattr(primary_item, "sub_category", None):
            type_label = primary_item.sub_category.title()
        else:
            type_label = self._CATEGORY_LABELS.get(primary_item.category.lower(), primary_item.category.lower()).title()
            
        vibe = ""
        if "layered" in rule_tags:
            vibe = "Layered "
        elif "harmonious" in rule_tags:
            vibe = "Harmonious "
        elif "contrasting" in rule_tags:
            vibe = "Bold "
        elif "relaxed" in rule_tags:
            vibe = "Relaxed "
            
        return f"{vibe}{colour} {type_label} Look"


# Global outfit engine instance
outfit_engine = OutfitEngine()
