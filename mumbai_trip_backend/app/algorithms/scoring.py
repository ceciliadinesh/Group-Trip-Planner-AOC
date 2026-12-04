
import pandas as pd


CATEGORY_SCORES = {
    "museum": 9,
    "attraction": 9,
    "historic": 8,
    "viewpoint": 8,
    "beach": 8,
    "nature": 8,
    "park": 7,
    "religious": 6,
    "place_of_worship": 6,
    "market": 6,
    "mall": 5,
    "cafe": 5,
    "other": 5,
}


def score_destinations(destinations: pd.DataFrame) -> pd.DataFrame:
    if destinations.empty:
        return destinations.copy()

    df = destinations.copy()

    # Normalize category names before scoring.
    df["category"] = (
        df["category"]
        .fillna("other")
        .astype(str)
        .str.strip()
        .str.lower()
    )

    df["value_score"] = (
        df["category"]
        .map(CATEGORY_SCORES)
        .fillna(5)
        .astype(float)
    )

    # Small bonus for destinations with a listed website.
    if "website" in df.columns:
        has_website = (
            df["website"].notna()
            & df["website"].astype(str).str.strip().ne("")
        )
        df.loc[has_website, "value_score"] += 0.5

    return df
