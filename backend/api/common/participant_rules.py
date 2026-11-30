################################################
# Author                : DINESHKUMAR A
# Created Date          : 30th NOV, 2026
# Last Date Modified    : 30th NOV, 2026
# Description           : Configurable participant business rules
################################################

import os
import re

# =========================================================
# CONSTANTS
# =========================================================

ADULT_AGE_THRESHOLD_ENV = "ADULT_AGE_THRESHOLD"

DEFAULT_ADULT_AGE_THRESHOLD = 18

PHONE_PATTERN = r"\+?[0-9\s\-()]{7,20}"

MIN_PHONE_DIGITS = 7

# =========================================================
# AGE CLASSIFICATION
# =========================================================

def adult_age_threshold():

    value = os.getenv(ADULT_AGE_THRESHOLD_ENV)

    if value is None:

        return DEFAULT_ADULT_AGE_THRESHOLD

    try:

        threshold = int(value)

    except (TypeError, ValueError):

        return DEFAULT_ADULT_AGE_THRESHOLD

    if threshold < 0:

        return DEFAULT_ADULT_AGE_THRESHOLD

    return threshold


def is_adult(age):

    if age is None:

        return False

    return age >= adult_age_threshold()


# =========================================================
# PHONE VALIDATION
# =========================================================

def is_valid_phone(phone):

    if phone is None:

        return True

    value = str(phone).strip()

    if not value:

        return True

    if not re.fullmatch(PHONE_PATTERN, value):

        return False

    return sum(character.isdigit() for character in value) >= MIN_PHONE_DIGITS
