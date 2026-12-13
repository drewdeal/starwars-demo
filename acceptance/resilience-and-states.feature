Feature: Resilience and data states
  As Morgan, the second-screen fan-collector
  I want loading, failure, and empty craft to be obvious
  So that I can tell a slow lookup from a failure, and a pilot from someone with no craft

  The character catalog is loaded from swapi.info. While that fetch is in
  flight, the datapad shows a loading state. If the source fails or returns
  invalid data, Morgan sees a plain-language error and a way to try again,
  never a raw error page or the invalid payload.

  59 of the 82 characters pilot neither a starship nor a vehicle. An empty
  craft list shows None. A character who does pilot craft shows those
  starships and vehicles by name.

  Scenario: A loading state shows while character data is on the way
    Given character data is still loading
    When Morgan opens the datapad
    Then the datapad shows that character data is loading
    And the character list is not presented as ready
    And the datapad does not show an error

  Scenario Outline: A failed or invalid source shows an error Morgan can retry
    Given the character data source <outcome>
    When Morgan opens the datapad
    Then the datapad tells Morgan that character data could not be loaded
    And the datapad offers a retry
    And the datapad does not show raw failure output

    Examples:
      | outcome              |
      | fails                |
      | returns invalid data |

  Scenario: Retry loads the catalog once the source recovers
    Given the character data source fails
    And Morgan is looking at the datapad
    When the character data source recovers
    And Morgan retries loading character data
    Then the character list shows all 82 characters
    And Luke Skywalker is selected

  Scenario: A character who pilots craft shows those starships and vehicles
    Given Morgan has opened the datapad
    When Morgan selects "Luke Skywalker"
    Then the starships shown are exactly these, in any order:
      | name             |
      | X-wing           |
      | Imperial shuttle |
    And the vehicles shown are exactly these, in any order:
      | name                  |
      | Snowspeeder           |
      | Imperial Speeder Bike |

  # Yoda is one of the 59 characters with neither starships nor vehicles.
  Scenario: A character with no starships or vehicles shows an empty state
    Given Morgan has opened the datapad
    When Morgan selects "Yoda"
    Then the starships show "None"
    And the vehicles show "None"
    And the datapad does not show an error
