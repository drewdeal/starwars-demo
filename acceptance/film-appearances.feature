Feature: Film appearances
  As Morgan, the second-screen fan-collector
  I want every original and prequel film on the profile, in episode order
  So that I can tell which era a character belongs to, including the films they missed

  The strip always lists all six films. Order follows episode number:
  Episode I through Episode VI. Film URL order is different: the first film
  URL is A New Hope, which is Episode IV. That URL order is not the strip order.

  A film the character appeared in is active. A film they did not appear in
  is dimmed. Active and dimmed are how Morgan tells the two apart.

  Background:
    Given Morgan has opened the datapad

  Scenario: Luke Skywalker's films are active and the others are dimmed
    When Morgan selects "Luke Skywalker"
    Then the film strip shows these episodes in this order:
      | episode | title                      | presence |
      | I       | The Phantom Menace         | dimmed   |
      | II      | Attack of the Clones       | dimmed   |
      | III     | Revenge of the Sith        | active   |
      | IV      | A New Hope                 | active   |
      | V       | The Empire Strikes Back    | active   |
      | VI      | Return of the Jedi         | active   |

  Scenario: Boba Fett's appearances are a different set
    When Morgan selects "Boba Fett"
    Then the film strip shows these episodes in this order:
      | episode | title                      | presence |
      | I       | The Phantom Menace         | dimmed   |
      | II      | Attack of the Clones       | active   |
      | III     | Revenge of the Sith        | dimmed   |
      | IV      | A New Hope                 | dimmed   |
      | V       | The Empire Strikes Back    | active   |
      | VI      | Return of the Jedi         | active   |
