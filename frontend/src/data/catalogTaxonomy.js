export const CATALOG_TAXONOMY = {
  "categories": [
    {
      "id": "original-string-art",
      "label": "Original String Art",
      "subcategories": [
        {
          "id": "portraits",
          "label": "Portraits",
          "pinPresets": [
            200,
            288,
            360
          ],
          "frames": [
            "teak-ring",
            "matte-black",
            "unframed"
          ]
        },
        {
          "id": "mandala-sacred",
          "label": "Mandala & Sacred",
          "pinPresets": [
            200,
            288
          ],
          "frames": [
            "gold-bezel",
            "matte-black"
          ]
        },
        {
          "id": "abstract-waves",
          "label": "Abstract & Waves",
          "pinPresets": [
            288,
            360
          ],
          "frames": [
            "matte-black",
            "unframed"
          ]
        }
      ]
    },
    {
      "id": "diy-kits",
      "label": "DIY Kits & Presets",
      "subcategories": [
        {
          "id": "kit-200",
          "label": "200-Pin Starter Kit",
          "pinPresets": [
            200
          ],
          "frames": [
            "kit-hoop"
          ]
        },
        {
          "id": "kit-288",
          "label": "288-Pin Studio Kit",
          "pinPresets": [
            288
          ],
          "frames": [
            "studio-hoop"
          ]
        }
      ]
    },
    {
      "id": "curated-drops",
      "label": "Curated Festive Drops",
      "subcategories": [
        {
          "id": "festive-editions",
          "label": "Festive Editions",
          "pinPresets": [
            200,
            288
          ],
          "frames": [
            "gold-bezel",
            "teak-ring"
          ]
        }
      ]
    }
  ],
  "frames": {
    "teak-ring": "Teak Wood Ring",
    "matte-black": "Matte Black Frame",
    "gold-bezel": "Antique Gold Bezel",
    "kit-hoop": "200-Pin Kit Hoop",
    "studio-hoop": "288-Pin Studio Hoop",
    "unframed": "Unframed Template"
  }
};

export function resolveSelection({ categoryId, subcategoryId, pinPreset, frameId }) {
  const cat = CATALOG_TAXONOMY.categories.find((c) => c.id === categoryId) || CATALOG_TAXONOMY.categories[0];
  const sub = cat.subcategories.find((s) => s.id === subcategoryId) || cat.subcategories[0];
  const validPins = sub.pinPresets.includes(Number(pinPreset)) ? Number(pinPreset) : sub.pinPresets[0];
  const validFrame = sub.frames.includes(frameId) ? frameId : sub.frames[0];
  return { categoryId: cat.id, subcategoryId: sub.id, pinPreset: validPins, frameId: validFrame, validPins, validFrames: sub.frames };
}
