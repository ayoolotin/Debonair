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
        for combo in combinations_list:
            score, rule_tags = self._score_outfit(combo)
            if score > 0:  # Only include valid outfits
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
        bottoms = [i for i in available_items if i.category in ('bottom', 'dress')]
        outers  = [i for i in available_items if i.category == 'outer']
        shoes   = [i for i in available_items if i.category == 'shoes']

        combinations_list = []

        if query_item.category == 'top':
            for bottom in bottoms:
                combo = [query_item, bottom]
                combinations_list.append(combo.copy())
                for outer in outers:
                    combinations_list.append(combo + [outer])
                for shoe in shoes[:3]:
                    combinations_list.append(combo + [shoe])
                for outer in outers:
                    for shoe in shoes[:2]:
                        combinations_list.append(combo + [outer, shoe])

        elif query_item.category in ('bottom', 'dress'):
            for top in tops:
                combo = [top, query_item]
                combinations_list.append(combo.copy())
                for outer in outers:
                    combinations_list.append(combo + [outer])
                for shoe in shoes[:3]:
                    combinations_list.append(combo + [shoe])

        elif query_item.category == 'outer':
            for top in tops:
                for bottom in bottoms:
                    combo = [top, bottom, query_item]
                    combinations_list.append(combo.copy())
                    for shoe in shoes[:2]:
                        combinations_list.append(combo + [shoe])

        elif query_item.category == 'shoes':
            for top in tops:
                for bottom in bottoms:
                    combo = [top, bottom, query_item]
                    combinations_list.append(combo.copy())
                    for outer in outers[:2]:
                        combinations_list.append(combo + [outer])

        # ── Relaxed fallback ─────────────────────────────────────────────────
        # Used when strict top+bottom rules couldn't be met (e.g. wardrobe
        # has only tops). We still NEVER pair an item with another item of
        # the same category — a top must go with a bottom/outer/shoes/dress.
        if not combinations_list:
            logger.warning(
                f"Strict rules produced 0 outfits for category '{query_item.category}'. "
                "Falling back to cross-category relaxed generation."
            )

            # Group available items by category (excluding query item's own category)
            by_cat: dict[str, list] = {}
            for item in available_items:
                if item.category != query_item.category:   # ← key: different category only
                    by_cat.setdefault(item.category, []).append(item)

            # Complementary priority map: what do we ideally pair with each category?
            COMPLEMENT_PRIORITY: dict[str, list[str]] = {
                'top':    ['bottom', 'outer', 'shoes', 'dress'],
                'bottom': ['top', 'outer', 'shoes'],
                'outer':  ['top', 'bottom', 'shoes'],
                'dress':  ['outer', 'shoes'],
                'shoes':  ['top', 'bottom', 'outer'],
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

        # Hard rule: never two items of the same category (shirt+shirt, etc.)
        # 'top' is the only category that can appear more than once in theory,
        # but we ban all duplicates for clean outfit recommendations.
        if len(categories) != len(set(categories)):
            return 0.0, ["duplicate_category"]

        has_top    = 'top' in categories
        has_bottom = 'bottom' in categories or 'dress' in categories

        # Max 1 outer — hard rule
        outer_count = categories.count('outer')
        if outer_count > 1:
            return 0.0, ["too_many_outers"]

        # Soft rule: preferred but not blocking (relaxed fallback outfits won't have both)
        if not (has_top and has_bottom):
            rule_tags.append("relaxed")
            score = 40.0  # Start lower so strict outfits rank higher
        
        if outer_count == 1:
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
    
    def generate_outfit_description(
        self,
        outfit_items: List[WardrobeItem],
        rule_tags: List[str]
    ) -> str:
        """Generate a human-readable description for an outfit."""
        descriptions = []
        
        if "harmonious" in rule_tags:
            descriptions.append("Balanced color palette")
        elif "contrasting" in rule_tags:
            descriptions.append("Bold contrasting colors")
        
        if "layered" in rule_tags:
            descriptions.append("with layering")
        
        if "complete" in rule_tags:
            descriptions.append("complete outfit")
        else:
            descriptions.append("casual look")
        
        # Combine descriptions
        if len(descriptions) > 0:
            return " ".join(descriptions).capitalize()
        
        return "Stylish combination"


# Global outfit engine instance
outfit_engine = OutfitEngine()
