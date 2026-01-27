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
        Generate valid outfit combinations based on rules.
        
        Rules:
        - Max 1 outer layer
        - Mandatory top + bottom (or dress)
        - Optional shoes
        """
        # Categorize available items
        tops = [item for item in available_items if item.category == 'top']
        bottoms = [item for item in available_items if item.category in ['bottom', 'dress']]
        outers = [item for item in available_items if item.category == 'outer']
        shoes = [item for item in available_items if item.category == 'shoes']
        
        combinations_list = []
        
        if query_item.category == 'top':
            # Query is a top, need bottom, optional outer and shoes
            for bottom in bottoms:
                # Top + Bottom
                combo = [query_item, bottom]
                combinations_list.append(combo.copy())
                
                # Top + Bottom + Outer
                for outer in outers:
                    combo_with_outer = combo + [outer]
                    combinations_list.append(combo_with_outer.copy())
                
                # Top + Bottom + Shoes
                for shoe in shoes[:3]:  # Limit shoes to avoid too many combos
                    combo_with_shoes = combo + [shoe]
                    combinations_list.append(combo_with_shoes.copy())
                
                # Top + Bottom + Outer + Shoes
                for outer in outers:
                    for shoe in shoes[:2]:
                        combo_full = combo + [outer, shoe]
                        combinations_list.append(combo_full.copy())
        
        elif query_item.category in ['bottom', 'dress']:
            # Query is a bottom/dress, need top, optional outer and shoes
            for top in tops:
                # Top + Bottom
                combo = [top, query_item]
                combinations_list.append(combo.copy())
                
                # Top + Bottom + Outer
                for outer in outers:
                    combo_with_outer = combo + [outer]
                    combinations_list.append(combo_with_outer.copy())
                
                # Top + Bottom + Shoes
                for shoe in shoes[:3]:
                    combo_with_shoes = combo + [shoe]
                    combinations_list.append(combo_with_shoes.copy())
        
        elif query_item.category == 'outer':
            # Query is an outer, need top + bottom
            for top in tops:
                for bottom in bottoms:
                    combo = [top, bottom, query_item]
                    combinations_list.append(combo.copy())
                    
                    # Add shoes
                    for shoe in shoes[:2]:
                        combo_with_shoes = combo + [shoe]
                        combinations_list.append(combo_with_shoes.copy())
        
        elif query_item.category == 'shoes':
            # Query is shoes, need top + bottom
            for top in tops:
                for bottom in bottoms:
                    combo = [top, bottom, query_item]
                    combinations_list.append(combo.copy())
                    
                    # Add outer
                    for outer in outers[:2]:
                        combo_with_outer = combo + [outer]
                        combinations_list.append(combo_with_outer.copy())
        
        logger.info(f"Generated {len(combinations_list)} combinations")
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
        
        # Check mandatory rules
        categories = [item.category for item in outfit_items]
        
        # Must have top + bottom (or dress)
        has_top = 'top' in categories
        has_bottom = 'bottom' in categories or 'dress' in categories
        
        if not (has_top and has_bottom):
            return 0.0, ["invalid"]  # Invalid outfit
        
        # Max 1 outer
        outer_count = categories.count('outer')
        if outer_count > 1:
            return 0.0, ["too_many_outers"]
        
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
