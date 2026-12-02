import re
from typing import Dict, Any, List, Optional
from sqlalchemy.orm import Session
from app.models.entities import Plot, Venture

class RequirementExtractionAgent:
    """
    Intelligently parses client architectural prompts into structured design requirements
    matching the Part 8 schema.
    Strictly preserves:
    - Never silently assumes Duplex, Luxury Villa, Swimming Pool, or Multiple Floors
    - Full multilingual tolerance (English, Telugu, Tanglish, Hindi, Hinglish)
    - Typo and phonetic spelling correction
    - Explicit negative constraint / exclusion tracking ('vaddu', 'no', 'avoid')
    """

    OFF_TOPIC_REPLY = (
        "I can help you with plots, house designs, interiors, construction, and property-related questions. "
        "What would you like to know about your home?"
    )

    REAL_ESTATE_KEYWORDS = [
        "plot", "plots", "land", "parcel", "acre", "sq yard", "gajalu", "venture",
        "house", "home", "villa", "duplex", "triplex", "apartment", "building", "construct",
        "floor", "floors", "story", "storey", "room", "bedroom", "bhk", "1bhk", "2bhk", "3bhk", "4bhk", "kitchen",
        "living", "hall", "bathroom", "bath", "balcony", "terrace", "pooja", "porch", "patio",
        "facing", "north", "south", "east", "west", "vastu", "vaasthu",
        "interior", "marble", "granite", "wood", "tile", "paint", "color", "colour",
        "ceiling", "chandelier", "lighting", "staircase", "railing", "glass",
        "cost", "quotation", "price", "budget", "rate", "estimate", "builder",
        "foundation", "brick", "slab", "plumbing", "electrical", "wiring", "mep",
        "document", "deed", "rera", "title", "escrow", "permit", "walkthrough", "3d",
        # Tanglish / Telugu terms
        "unda", "kavali", "vaddu", "pedda", "chinna", "nunchi", "varaku", "naaku",
        "illu", "inti", "gadi", "dharalu", "chudali", "veedhi", "roodu", "normal",
        # Hindi / Hinglish terms
        "chahiye", "nahi", "mat", "kamra", "kholna", "banao", "makan", "zameen", "daam", "sadharan"
    ]

    SPELLING_CORRECTIONS = {
        "duplx": "duplex",
        "hous": "house",
        "vila": "villa",
        "vilas": "villas",
        "facng": "facing",
        "fasing": "facing",
        "bult": "built",
        "marbel": "marble",
        "cieling": "ceiling",
        "chandlier": "chandelier",
        "electrik": "electrical",
        "kichen": "kitchen",
        "bedrom": "bedroom",
        "livng": "living",
        "pluming": "plumbing",
        "stares": "stairs",
        "simpel": "simple",
        "swiming": "swimming"
    }

    def normalize_text(self, text: str) -> str:
        words = text.split()
        normalized = []
        for w in words:
            clean = re.sub(r'[^\w]', '', w.lower())
            corrected = self.SPELLING_CORRECTIONS.get(clean, clean)
            normalized.append(corrected)
        return " ".join(normalized)

    def is_domain_relevant(self, text: str) -> bool:
        normalized = self.normalize_text(text)
        
        # Explicit non-real-estate exclusions
        unrelated = [
            "favorite movie", "actor", "cricket", "football", "ipl", "score",
            "recipe", "cooking biryani", "weather today", "joke", "song", "dance",
            "politics", "president", "stock market news", "crypto trading"
        ]
        for u in unrelated:
            if u in normalized:
                return False

        # Check for real estate relevance
        for kw in self.REAL_ESTATE_KEYWORDS:
            if kw in normalized:
                return True
        return False

    def extract_structured_requirements(self, prompt: str) -> Dict[str, Any]:
        """
        Extracts structured requirements matching the strict Part 8 schema:
        {
          "property_type": "house",
          "house_style": "simple",
          "bedrooms": 2,
          "bathrooms": null,
          "floors": null,
          "facing_direction": null,
          "interior_style": null,
          "required_features": [],
          "excluded_features": [],
          "unknown_details": [],
          "original_user_prompt": "..."
        }
        """
        normalized = self.normalize_text(prompt)
        p_lower = prompt.lower()
        
        required_features: List[str] = []
        excluded_features: List[str] = []
        unknown_details: List[str] = []

        # ----------------------------------------------------
        # 1. NEGATIVE EXCLUSIONS (Check first to avoid false positives)
        # ----------------------------------------------------
        # Telugu: "vaddu", "oddu" / Hindi: "nahi", "mat" / English: "no", "without", "avoid", "don't want"
        if ("duplex vaddu" in p_lower or "no duplex" in p_lower or "not duplex" in p_lower or 
            "vaddu duplex" in p_lower or "duplex nahi" in p_lower or "avoid duplex" in p_lower):
            excluded_features.append("duplex style")

        if ("pool vaddu" in p_lower or "swimming pool vaddu" in p_lower or "no swimming pool" in p_lower or 
            "no pool" in p_lower or "avoid pool" in p_lower or "pool nahi" in p_lower or "without pool" in p_lower):
            excluded_features.append("swimming pool")

        if ("red colour vaddu" in p_lower or "red color vaddu" in p_lower or "no red" in p_lower or 
            "avoid red" in p_lower or "red nahi" in p_lower or "kitchen lo red" in p_lower):
            excluded_features.append("red color kitchen cabinets")

        if ("dark wall vaddu" in p_lower or "no dark walls" in p_lower or "avoid dark walls" in p_lower):
            excluded_features.append("dark charcoal walls")

        if ("chandelier vaddu" in p_lower or "no chandelier" in p_lower):
            excluded_features.append("large chandelier")

        # ----------------------------------------------------
        # 2. PROPERTY TYPE (Never assume duplex or villa)
        # ----------------------------------------------------
        property_type = "house"
        if "duplex" in normalized and "duplex style" not in excluded_features:
            property_type = "duplex"
        elif "villa" in normalized or "vila" in normalized:
            property_type = "villa"
        elif "apartment" in normalized or "flat" in normalized:
            property_type = "apartment"
        elif "bungalow" in normalized:
            property_type = "bungalow"
        elif "cottage" in normalized:
            property_type = "cottage"
        else:
            property_type = "house"

        # ----------------------------------------------------
        # 3. HOUSE STYLE (Defaults to "simple" unless specified)
        # ----------------------------------------------------
        house_style = "simple"
        if "luxury" in normalized or "luxurious" in normalized:
            house_style = "luxury"
        elif "contemporary" in normalized or "modern" in normalized:
            house_style = "contemporary"
        elif "traditional" in normalized or "courtyard" in normalized:
            house_style = "traditional"
        elif "minimalist" in normalized:
            house_style = "minimalist"
        elif "simple" in normalized or "normal" in normalized or "sadharan" in normalized:
            house_style = "simple"
        else:
            house_style = "simple"

        # ----------------------------------------------------
        # 4. BEDROOMS (BHK)
        # ----------------------------------------------------
        bedrooms: Optional[int] = None
        if "1bhk" in normalized or "1 bedroom" in normalized or "one bedroom" in normalized:
            bedrooms = 1
        elif "2bhk" in normalized or "2 bedroom" in normalized or "two bedroom" in normalized:
            bedrooms = 2
        elif "3bhk" in normalized or "3 bedroom" in normalized or "three bedroom" in normalized:
            bedrooms = 3
        elif "4bhk" in normalized or "4 bedroom" in normalized or "four bedroom" in normalized:
            bedrooms = 4
        elif "5bhk" in normalized or "5 bedroom" in normalized:
            bedrooms = 5

        # ----------------------------------------------------
        # 5. BATHROOMS
        # ----------------------------------------------------
        bathrooms: Optional[int] = None
        bath_match = re.search(r'(\d+)\s*(?:bath|bathroom|washroom)', normalized)
        if bath_match:
            bathrooms = int(bath_match.group(1))

        # ----------------------------------------------------
        # 6. FLOORS (Do NOT assume multiple floors if simple 2BHK)
        # ----------------------------------------------------
        floors: Optional[int] = None
        if property_type == "duplex":
            floors = 2
        elif "single floor" in normalized or "1 floor" in normalized or "ground floor" in normalized:
            floors = 1
        elif "2 floor" in normalized or "two floor" in normalized or "2 stories" in normalized or "2 story" in normalized:
            floors = 2
        elif "3 floor" in normalized or "three floor" in normalized:
            floors = 3

        # ----------------------------------------------------
        # 7. FACING DIRECTION
        # ----------------------------------------------------
        facing_direction: Optional[str] = None
        if "north-east" in normalized or "northeast" in normalized:
            facing_direction = "north-east"
        elif "north-west" in normalized or "northwest" in normalized:
            facing_direction = "north-west"
        elif "south-east" in normalized or "southeast" in normalized:
            facing_direction = "south-east"
        elif "south-west" in normalized or "southwest" in normalized:
            facing_direction = "south-west"
        elif "north" in normalized:
            facing_direction = "north"
        elif "south" in normalized:
            facing_direction = "south"
        elif "east" in normalized:
            facing_direction = "east"
        elif "west" in normalized:
            facing_direction = "west"

        # ----------------------------------------------------
        # 8. INTERIOR STYLE
        # ----------------------------------------------------
        interior_style: Optional[str] = None
        if "minimalist" in normalized:
            interior_style = "minimalist"
        elif "warm wood" in normalized or "scandinavian" in normalized:
            interior_style = "scandinavian warm wood"
        elif "italian marble" in normalized or "marble" in normalized:
            interior_style = "polished marble finish"
        elif "simple" in normalized:
            interior_style = "clean and functional"

        # ----------------------------------------------------
        # 9. REQUIRED FEATURES (Only explicitly mentioned items)
        # ----------------------------------------------------
        if "swimming pool" in normalized and "swimming pool" not in excluded_features:
            required_features.append("swimming pool")
        if ("chandelier" in normalized or "pedda chandelier" in p_lower) and "large chandelier" not in excluded_features:
            required_features.append("large chandelier")
        if "double-height" in normalized or "double height" in normalized or "20ft ceiling" in normalized or "high ceiling" in normalized:
            required_features.append("double-height living room (20ft clear)")
        if "marble" in normalized:
            required_features.append("white marble flooring")
        if "open kitchen" in normalized or "island" in normalized:
            required_features.append("open modular kitchen with island")
        if "car parking" in normalized or "car porch" in normalized or "garage" in normalized:
            required_features.append("covered car parking porch")
        if "garden" in normalized or "terrace" in normalized:
            required_features.append("terrace garden space")
        if "pooja" in normalized:
            required_features.append("traditional pooja mandir space")

        # ----------------------------------------------------
        # 10. UNKNOWN DETAILS (Ask clarifications instead of guessing)
        # ----------------------------------------------------
        if floors is None:
            unknown_details.append("number of floors (assumed single-story)")
        if facing_direction is None:
            unknown_details.append("facing direction (Vastu orientation)")
        if bathrooms is None and bedrooms is not None:
            unknown_details.append("number of attached bathrooms")
        if not required_features and house_style == "simple":
            unknown_details.append("exterior paint or finish preference")

        return {
            "property_type": property_type,
            "house_style": house_style,
            "bedrooms": bedrooms,
            "bathrooms": bathrooms,
            "floors": floors,
            "facing_direction": facing_direction,
            "interior_style": interior_style,
            "required_features": required_features,
            "excluded_features": excluded_features,
            "unknown_details": unknown_details,
            "original_user_prompt": prompt
        }

    def generate_clarifications(self, specs: Dict[str, Any]) -> List[Dict[str, Any]]:
        """Formulates clarifying questions when material details are missing."""
        questions: List[Dict[str, Any]] = []

        if "number of floors (assumed single-story)" in specs.get("unknown_details", []):
            questions.append({
                "id": "cq_floors",
                "question": "Would you prefer a single-story (ground floor only) or a 2-story (duplex) structure?",
                "category": "Structure",
                "options": ["Single-story (Ground floor only)", "Two-story structure", "Leave to architect recommendation"]
            })

        if "facing_direction (Vastu orientation)" in specs.get("unknown_details", []):
            questions.append({
                "id": "cq_facing",
                "question": "Do you have a preferred entrance orientation (Vastu facing)?",
                "category": "Orientation",
                "options": ["East-facing (Morning sun)", "North-facing", "West-facing", "No specific preference"]
            })

        if not questions:
            questions.append({
                "id": "cq_finishes",
                "question": "Which exterior finish style fits your aesthetic best?",
                "category": "Finishes",
                "options": ["Clean plastered masonry with warm earth tones", "Contemporary stone cladding accents", "Classic brickwork finish"]
            })

        return questions

    def extract_from_prompt(self, prompt: str) -> Dict[str, Any]:
        """Bridge method providing structured requirements and clarification questions."""
        specs = self.extract_structured_requirements(prompt)
        questions = self.generate_clarifications(specs)
        return {
            "extracted": specs,
            "questions": questions
        }

    def process_chat_query(self, user_message: str, db: Session) -> Dict[str, Any]:
        """Processes real-estate conversational queries with domain verification."""
        if not self.is_domain_relevant(user_message):
            return {
                "reply": self.OFF_TOPIC_REPLY,
                "is_domain_relevant": False,
                "intent": "OFF_TOPIC",
                "extracted_specs": None
            }

        normalized = self.normalize_text(user_message)
        p_lower = user_message.lower()

        # Plot Inventory Inquiry Check
        is_plot_query = "plot" in normalized or "unda" in p_lower or "available" in normalized or "plots" in normalized
        facing_filter = None
        if "west" in normalized:
            facing_filter = "WEST"
        elif "east" in normalized:
            facing_filter = "EAST"
        elif "north" in normalized:
            facing_filter = "NORTH"
        elif "south" in normalized:
            facing_filter = "SOUTH"

        if is_plot_query and facing_filter:
            plots = db.query(Plot).filter(Plot.facing.ilike(f"%{facing_filter}%")).all()
            avail = [p for p in plots if p.status == "AVAILABLE"]
            if avail:
                plot_items = ", ".join([f"{p.plot_number} ({p.area_sq_yards} sq.yds at ${p.total_price:,.0f})" for p in avail])
                reply = (
                    f"Avunu! We have {len(avail)} available {facing_filter}-facing plot(s) in Aura Celestial Greens: "
                    f"{plot_items}. You can inspect the interactive layout or reserve directly."
                )
            else:
                reply = (
                    f"Presently all {facing_filter}-facing parcels in this sector are reserved. "
                    f"However, we have prime North-East and North-facing corner plots available (e.g. LOT #01 and LOT #03). "
                    f"Would you like to explore those?"
                )
            return {
                "reply": reply,
                "is_domain_relevant": True,
                "intent": "PLOT_INVENTORY_QUERY",
                "extracted_specs": {"facing": facing_filter, "available_count": len(avail)}
            }

        # Design & Customization Intent
        specs = self.extract_structured_requirements(user_message)
        reply_parts = []
        if "unda" in p_lower or "kavali" in p_lower or "naaku" in p_lower or "vaddu" in p_lower:
            reply_parts.append("Kandipoga! I understood your requirements:")
        else:
            reply_parts.append("Got it! Here are the exact requirements extracted from your request:")

        bhk_label = f"{specs['bedrooms']}BHK " if specs['bedrooms'] else ""
        floors_label = f"{specs['floors']}-Floor " if specs['floors'] else "Single-story "
        facing_label = f"({specs['facing_direction'].title()} Facing) " if specs['facing_direction'] else ""
        
        reply_parts.append(f"• Layout: {floors_label}{bhk_label}{specs['house_style'].title()} {specs['property_type'].title()} {facing_label}")

        if specs['required_features']:
            reply_parts.append(f"• Requested Features: {', '.join(specs['required_features'])}")

        if specs['excluded_features']:
            reply_parts.append(f"• Strictly Excluded as Requested: {', '.join(specs['excluded_features'])}")

        if specs['unknown_details']:
            reply_parts.append(f"• Unspecified Details (Neutral Defaults Applied): {', '.join(specs['unknown_details'])}")

        reply_parts.append("Would you like me to generate a 3D architectural elevation matching these exact specifications?")

        return {
            "reply": "\n".join(reply_parts),
            "is_domain_relevant": True,
            "intent": "DESIGN_REQUIREMENTS",
            "extracted_specs": specs
        }

requirement_agent = RequirementExtractionAgent()
