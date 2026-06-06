/**
 * Mock data for the shutter dashboard.
 *
 * Shape mirrors how this might map onto Home Assistant `cover.*` entities
 * later: each cover has an entity id, a friendly name and a position
 * (0 = fully closed, 100 = fully open). The grouping by floor / room is the
 * dashboard's own structure, layered on top of the entities.
 */
window.HOME = {
  floors: [
    {
      id: "upper",
      name: "Upper Floor",
      rooms: [
        {
          id: "bedroom",
          name: "Bedroom",
          covers: [
            { id: "cover.bedroom_left", name: "Left Window", position: 100 },
            { id: "cover.bedroom_right", name: "Right Window", position: 80 },
            { id: "cover.bedroom_balcony", name: "Balcony Door", position: 0 },
          ],
        },
        {
          id: "kids",
          name: "Kids' Room",
          covers: [
            { id: "cover.kids_window", name: "Window", position: 40 },
            { id: "cover.kids_skylight", name: "Skylight", position: 100 },
          ],
        },
        {
          id: "bathroom_up",
          name: "Bathroom",
          covers: [
            { id: "cover.bathroom_up_window", name: "Window", position: 60 },
          ],
        },
      ],
    },
    {
      id: "ground",
      name: "Ground Floor",
      rooms: [
        {
          id: "living",
          name: "Living Room",
          covers: [
            { id: "cover.living_south_1", name: "South Window 1", position: 100 },
            { id: "cover.living_south_2", name: "South Window 2", position: 100 },
            { id: "cover.living_terrace", name: "Terrace Door", position: 50 },
          ],
        },
        {
          id: "kitchen",
          name: "Kitchen",
          covers: [
            { id: "cover.kitchen_window", name: "Window", position: 75 },
            { id: "cover.kitchen_door", name: "Garden Door", position: 0 },
          ],
        },
        {
          id: "office",
          name: "Office",
          covers: [
            { id: "cover.office_window", name: "Window", position: 30 },
          ],
        },
      ],
    },
    {
      id: "basement",
      name: "Basement",
      rooms: [
        {
          id: "hobby",
          name: "Hobby Room",
          covers: [
            { id: "cover.hobby_window", name: "Window", position: 0 },
          ],
        },
        {
          id: "laundry",
          name: "Laundry",
          covers: [
            { id: "cover.laundry_window", name: "Window", position: 0 },
          ],
        },
      ],
    },
  ],
};
