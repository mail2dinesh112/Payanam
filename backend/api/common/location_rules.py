################################################
# Author                : DINESHKUMAR A
# Created Date          : 30th NOV, 2026
# Last Date Modified    : 30th NOV, 2026
# Description           : Location and Google Maps link validation
################################################

from urllib.parse import urlparse

# =========================================================
# CONSTANTS
# =========================================================

GOOGLE_DOMAINS = (
    "google.com",
    "google.co.in",
    "google.co.uk",
    "google.ca",
    "google.com.au",
    "google.de",
    "google.fr",
    "google.co.jp",
    "goo.gl"
)

ALLOWED_SCHEMES = (
    "http",
    "https"
)

# =========================================================
# GOOGLE MAPS LINK VALIDATION
# =========================================================

def is_valid_maps_link(value):

    if value is None:

        return True

    link = str(value).strip()

    if not link:

        return True

    parsed = urlparse(link)

    if parsed.scheme not in ALLOWED_SCHEMES:

        return False

    host = (parsed.hostname or "").lower()

    if not host:

        return False

    is_google = any(
        host == domain or host.endswith(f".{domain}")
        for domain in GOOGLE_DOMAINS
    )

    if not is_google:

        return False

    return (
        "/maps" in parsed.path.lower()
        or host.startswith("maps.")
        or host in ("goo.gl", "maps.google.com")
    )
