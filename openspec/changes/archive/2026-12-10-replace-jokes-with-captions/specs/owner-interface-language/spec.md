# Spec Delta

## MODIFIED Requirements

### Requirement: Owner screens show content in the locale
Category, Origin, Severity, Ridiculousness and Attribute names, review reasons and statuses, the caption in the review queue, place names, the street address and dates SHALL be shown in the locale's language, with dates in the city's time zone and the street address in local script in the city's local language and in Latin script otherwise. Where a value does not exist in that language, it is shown as missing generated text is. The Caption of every Site Language SHALL remain editable in any locale.

#### Scenario: Address in English
- **WHEN** the Owner reviews a City Note on Τοσίτσα in the English locale
- **THEN** the address reads "Tositsa" with its number and postcode, and the places are in English

#### Scenario: Address in Greek
- **WHEN** the Owner reviews the same City Note in the Greek locale
- **THEN** the address reads "Τοσίτσα" and the places, labels and Category are in Greek

#### Scenario: Editing the other language
- **WHEN** the Owner is in one Site Language's locale
- **THEN** the Caption of every Site Language can be overridden
