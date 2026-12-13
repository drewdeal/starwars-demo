Feature: At-a-glance character profile
  As Morgan, the second-screen fan-collector
  I want a selected character's identity on one profile
  So that I can see who they are, where they are from, and their core facts in a glance

  Selecting any character shows the same profile: name, height, mass, birth year,
  gender, hair, skin, eye color, species, and homeworld.
  Height is in centimeters and mass is in kilograms, as recorded.

  An empty species list is the word Unknown, an intentional gap rather than a
  blank. The catalog strings "unknown", "n/a", and "none" are shown as sent.

  Background:
    Given Morgan has opened the datapad

  Scenario: Selecting a character shows the at-a-glance profile
    When Morgan selects "Luke Skywalker"
    Then the at-a-glance profile shows:
      | field      | value          |
      | name       | Luke Skywalker |
      | height     | 172 cm         |
      | mass       | 77 kg          |
      | birth year | 19BBY          |
      | gender     | male           |
      | hair       | blond          |
      | skin       | fair           |
      | eye color  | blue           |
      | species    | Unknown        |
      | homeworld  | Tatooine       |

  # Luke is one of 32 characters whose species list is empty.
  Scenario: An empty species list shows Unknown
    When Morgan selects "Luke Skywalker"
    Then the profile shows species "Unknown"
    And Unknown is an intentional gap in the record
    And the species is not left blank
    And the profile is not in an error

  Scenario Outline: A recorded species is shown by name
    When Morgan selects "<character>"
    Then the profile shows species "<species>"

    Examples:
      | character             | species        |
      | C-3PO                 | Droid          |
      | Yoda                  | Yoda's species |
      | Jabba Desilijic Tiure | Hutt           |

  Scenario Outline: Unknown, n/a, and none stay readable
    When Morgan selects "<character>"
    Then the profile shows "<field>" as "<value>"
    And that value is shown as missing data
    And that value is not blank
    And the profile is not in an error

    Examples:
      | character   | field     | value   |
      | Yoda        | homeworld | unknown |
      | C-3PO       | hair      | n/a     |
      | Darth Vader | hair      | none    |
      | Chewbacca   | skin      | unknown |

  Scenario: A comma-formatted mass stays intact
    When Morgan selects "Jabba Desilijic Tiure"
    Then the profile shows mass "1,358 kg"
    And the mass does not display as "NaN"
    And the mass is not shortened to "1"
