Feature: Character search
  As Morgan, the second-screen fan-collector
  I want the character list ready when I arrive, and narrowed as I type
  So that I can find someone quickly without leaving the page

  The catalog is the 82 people from the six-film set. Search matches any
  part of a name, ignores letter case, and updates as Morgan types.
  Names in a "shows only" table are the complete set of matches, not a sort order.

  Scenario: The datapad opens on the character list with Luke Skywalker selected
    Given the character catalog is available
    When Morgan opens the datapad
    Then the character list shows all 82 characters
    And Luke Skywalker is selected
    And the profile shows the name "Luke Skywalker"

  Scenario Outline: A partial name narrows the list immediately
    Given Morgan has opened the datapad
    When Morgan types "<query>" into character search
    Then the character list shows only these characters, in any order:
      | name             |
      | Luke Skywalker   |
      | Anakin Skywalker |
      | Shmi Skywalker   |
    And the list updates before the search is submitted

    Examples:
      | query |
      | sky   |
      | SKY   |
      | Sky   |

  Scenario: Clearing the search restores the full character list
    Given Morgan has opened the datapad
    And Morgan has typed "sky" into character search
    When Morgan clears the character search
    Then the character list shows all 82 characters

  Scenario: A name with no matches shows a helpful empty state
    Given Morgan has opened the datapad
    When Morgan types "grogu" into character search
    Then the character list shows no characters
    And the datapad tells Morgan that no characters match "grogu"
    And the datapad suggests trying a few letters of a name
    And the datapad does not show an error
