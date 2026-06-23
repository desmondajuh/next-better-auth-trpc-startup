/* eslint-disable @typescript-eslint/no-explicit-any */
import { sql } from "./neon-client";

export interface Theme {
  id: string;
  name: string;
  display_name: string;
  description: string | null;
  preview_image: string | null;
  created_at: string;
  updated_at: string;
}

export interface RestaurantCustomization {
  id: string;
  restaurant_id: string;
  theme_id: string;
  primary_color: string;
  secondary_color: string;
  accent_color: string;
  background_color: string;
  text_color: string;
  landing_page_style: Record<string, any>;
  menu_style: Record<string, any>;
  custom_css: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

// Get all available themes
export async function getThemes(): Promise<Theme[]> {
  const themes = await sql`
    SELECT * FROM themes 
    ORDER BY name ASC
  `;
  return themes as Theme[];
}

// Get restaurant customization
export async function getRestaurantCustomization(
  restaurantId: string
): Promise<RestaurantCustomization | null> {
  const customizations = await sql`
    SELECT * FROM restaurant_customizations 
    WHERE restaurant_id = ${restaurantId} AND is_active = true
    LIMIT 1
  `;
  return (customizations[0] as RestaurantCustomization) || null;
}

// Get restaurant customization by slug
export async function getRestaurantCustomizationBySlug2(
  slug: string
): Promise<RestaurantCustomization | null> {
  const customizations = await sql`
    SELECT * FROM restaurant_customizations 
    WHERE restaurant_id = (SELECT id FROM restaurants WHERE slug = ${slug}) AND is_active = true
  `;
  return (customizations[0] as RestaurantCustomization) || null;
}

// Create or update restaurant customization
export async function upsertRestaurantCustomization2(
  restaurantId: string,
  customization: Partial<RestaurantCustomization>
): Promise<RestaurantCustomization> {
  const result = await sql`
    INSERT INTO restaurant_customizations (
      restaurant_id, theme_id, primary_color, secondary_color, 
      accent_color, background_color, text_color, landing_page_style, 
      menu_style, custom_css, updated_at
    ) VALUES (
      ${restaurantId}, ${customization.theme_id}, ${
    customization.primary_color
  }, 
      ${customization.secondary_color}, ${customization.accent_color}, 
      ${customization.background_color}, ${customization.text_color}, 
      ${JSON.stringify(customization.landing_page_style || {})}, 
      ${JSON.stringify(customization.menu_style || {})}, 
      ${customization.custom_css}, NOW()
    )
    ON CONFLICT (restaurant_id) 
    DO UPDATE SET
      theme_id = EXCLUDED.theme_id,
      primary_color = EXCLUDED.primary_color,
      secondary_color = EXCLUDED.secondary_color,
      accent_color = EXCLUDED.accent_color,
      background_color = EXCLUDED.background_color,
      text_color = EXCLUDED.text_color,
      landing_page_style = EXCLUDED.landing_page_style,
      menu_style = EXCLUDED.menu_style,
      custom_css = EXCLUDED.custom_css,
      updated_at = NOW()
    RETURNING *
  `;
  return result[0] as RestaurantCustomization;
}

// Create or update restaurant customization
export async function upsertRestaurantCustomization(
  restaurantId: string,
  customization: Partial<RestaurantCustomization>
): Promise<RestaurantCustomization> {
  const result = await sql`
    INSERT INTO restaurant_customizations (
      restaurant_id, theme_id, primary_color, secondary_color, 
      accent_color, background_color, text_color, landing_page_style, 
      menu_style, custom_css, updated_at
    ) VALUES (
      ${restaurantId}, ${customization.theme_id}, ${
    customization.primary_color
  }, 
      ${customization.secondary_color}, ${customization.accent_color}, 
      ${customization.background_color}, ${customization.text_color}, 
      ${JSON.stringify(customization.landing_page_style || {})}, 
      ${JSON.stringify(customization.menu_style || {})}, 
      ${customization.custom_css}, NOW()
    )
    ON CONFLICT (restaurant_id) 
    DO UPDATE SET
      theme_id = EXCLUDED.theme_id,
      primary_color = EXCLUDED.primary_color,
      secondary_color = EXCLUDED.secondary_color,
      accent_color = EXCLUDED.accent_color,
      background_color = EXCLUDED.background_color,
      text_color = EXCLUDED.text_color,
      landing_page_style = EXCLUDED.landing_page_style,
      menu_style = EXCLUDED.menu_style,
      custom_css = EXCLUDED.custom_css,
      updated_at = NOW()
    RETURNING *
  `;
  return result[0] as RestaurantCustomization;
}

// Get theme by ID
export async function getThemeById(themeId: string): Promise<Theme | null> {
  const themes = await sql`
    SELECT * FROM themes 
    WHERE id = ${themeId}
    LIMIT 1
  `;
  return (themes[0] as Theme) || null;
}
