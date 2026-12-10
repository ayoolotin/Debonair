/**
 * API client for Debonair backend
 */

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export interface WardrobeItem {
    id: string;
    name: string;
    category: string;
    sub_category?: string;
    color_hex: string;
    secondary_color_hex?: string;
    tertiary_color_hex?: string;
    image_path: string;
    is_underused: boolean;
    is_favorite: boolean;
    created_at: string;
}

export interface OutfitItem {
    id: string;
    name: string;
    category: string;
    color_hex: string;
    image_path: string;
}

export interface Outfit {
    id: string;
    items: OutfitItem[];
    rule_tags: string[];
    title: string;
    description: string;
}

export interface UploadResponse {
    item_id: string;
    status: string;
    category: string;
    color: string;
    name: string;
    image_url: string;
}

/**
 * Upload a clothing image
 */
export async function uploadImage(file: File): Promise<UploadResponse> {
    const formData = new FormData();
    formData.append('file', file);

    const response = await fetch(`${API_BASE_URL}/upload`, {
        method: 'POST',
        body: formData,
    });

    if (!response.ok) {
        const error = await response.json().catch(() => ({ detail: 'Upload failed' }));
        throw new Error(error.detail || 'Upload failed');
    }

    return response.json();
}

/**
 * Get all wardrobe items
 */
export async function getWardrobeItems(): Promise<WardrobeItem[]> {
    const response = await fetch(`${API_BASE_URL}/wardrobe`, {
        cache: 'no-store'
    });

    if (!response.ok) {
        throw new Error('Failed to fetch wardrobe items');
    }

    return response.json();
}

/**
 * Get a single wardrobe item
 */
export async function getWardrobeItem(id: string): Promise<WardrobeItem> {
    const response = await fetch(`${API_BASE_URL}/wardrobe/${id}`, {
        cache: 'no-store'
    });

    if (!response.ok) {
        throw new Error('Failed to fetch wardrobe item');
    }

    return response.json();
}

/**
 * Update a wardrobe item
 */
export async function updateWardrobeItem(
    id: string,
    data: { name?: string; is_favorite?: boolean; is_underused?: boolean; category?: string; color_hex?: string; secondary_color_hex?: string; tertiary_color_hex?: string }
): Promise<WardrobeItem> {
    const response = await fetch(`${API_BASE_URL}/wardrobe/${id}`, {
        method: 'PATCH',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
    });

    if (!response.ok) {
        throw new Error('Failed to update wardrobe item');
    }

    return response.json();
}

/**
 * Delete a wardrobe item
 */
export async function deleteWardrobeItem(id: string): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/wardrobe/${id}`, {
        method: 'DELETE',
    });

    if (!response.ok) {
        throw new Error('Failed to delete wardrobe item');
    }
}

/**
 * Generate outfit suggestions for a query item
 */
export async function generateOutfits(queryItemId: string): Promise<Outfit[]> {
    const response = await fetch(`${API_BASE_URL}/outfits/generate`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ query_item_id: queryItemId }),
    });

    if (!response.ok) {
        const error = await response.json().catch(() => ({ detail: 'Failed to generate outfits' }));
        throw new Error(error.detail || 'Failed to generate outfits');
    }

    const data = await response.json();
    return data.outfits;
}

/**
 * Get all saved outfits
 */
export async function getSavedOutfits(): Promise<Outfit[]> {
    const response = await fetch(`${API_BASE_URL}/outfits`, {
        cache: 'no-store'
    });

    if (!response.ok) {
        throw new Error('Failed to fetch saved outfits');
    }

    const data = await response.json();
    return data.outfits;
}

/**
 * Save an outfit
 */
export async function saveOutfit(outfitId: string): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/outfits/${outfitId}/save`, {
        method: 'POST',
    });

    if (!response.ok) {
        throw new Error('Failed to save outfit');
    }
}

/**
 * Create and save a manual outfit from selected wardrobe item IDs
 */
export async function createManualOutfit(itemIds: string[]): Promise<Outfit> {
    const response = await fetch(`${API_BASE_URL}/outfits/manual`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ item_ids: itemIds }),
    });

    if (!response.ok) {
        const error = await response.json().catch(() => ({ detail: 'Failed to create outfit' }));
        throw new Error(error.detail || 'Failed to create outfit');
    }

    return response.json();
}

/**
 * Delete an outfit
 */
export async function deleteOutfit(outfitId: string): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/outfits/${outfitId}`, {
        method: 'DELETE',
    });

    if (!response.ok) {
        throw new Error('Failed to delete outfit');
    }
}

/**
 * Submit feedback for an item or outfit
 */
export async function submitFeedback(data: {
    item_id?: string;
    outfit_id?: string;
    rating?: number;
    liked?: boolean;
}): Promise<void> {
    const response = await fetch(`${API_BASE_URL}/feedback`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
    });

    if (!response.ok) {
        throw new Error('Failed to submit feedback');
    }
}

/**
 * Get the full image URL for an image path
 */
export function getImageUrl(imagePath: string): string {
    // If it's already a full URL, return as-is
    if (imagePath.startsWith('http')) {
        return imagePath;
    }

    // If it starts with /uploads, use it directly
    if (imagePath.startsWith('/uploads/')) {
        return `${API_BASE_URL}${imagePath}`;
    }

    // Otherwise, assume it's just a filename
    return `${API_BASE_URL}/uploads/${imagePath}`;
}
