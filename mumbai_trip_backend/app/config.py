
import os
from dotenv import load_dotenv

load_dotenv()

# OpenStreetMap Overpass API
OVERPASS_URLS = [
    "https://overpass-api.de/api/interpreter",
    "https://overpass.kumi.systems/api/interpreter",
    "https://overpass.private.coffee/api/interpreter"
]

# OSRM road routing service
OSRM_URL = os.getenv(
    "OSRM_URL",
    "https://router.project-osrm.org"
)

REQUEST_TIMEOUT = 90

# Estimated admission costs per person (INR).
# These are assumptions, NOT verified ticket prices.
CATEGORY_COST_ESTIMATES = {
    "museum": 100,
    "attraction": 100,
    "viewpoint": 0,
    "park": 30,
    "beach": 0,
    "historic": 30,
    "place_of_worship": 0,
    "other": 50
}

# OSM destination categories
OSM_TAG_FILTERS = [
    'node["tourism"~"attraction|museum|viewpoint"]',
    'way["tourism"~"attraction|museum|viewpoint"]',
    'relation["tourism"~"attraction|museum|viewpoint"]',

    'node["leisure"="park"]',
    'way["leisure"="park"]',
    'relation["leisure"="park"]',

    'node["natural"="beach"]',
    'way["natural"="beach"]',
    'relation["natural"="beach"]',

    'node["historic"]',
    'way["historic"]',
    'relation["historic"]'
]
