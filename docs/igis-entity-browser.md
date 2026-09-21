# IGIS entity browser dashboard

How to assemble the utility entity browser sketched in
[the 2023 design docs](./design_docs-igis-2023_0.jpg) ([page 2](./design_docs-igis-2023_1.jpg))
and [the planning notes](./igis_planning_document.txt). The numbered regions in
the sketch map onto one Metabase dashboard:

- **0 — entity type selector**: a dashboard dropdown filter.
- **1 — entity table**: a table card whose rows, when clicked, set a "Selected
  entity" dashboard filter.
- **2 — map**: a pin map card that highlights and zooms to the selected entity
  and its service locations.
- **3 — poll button**: a popup on the map's markers that asks the polling API
  to put a device into real-time polling mode.

## Column conventions the map understands

The fork's Map visualization reacts to specially named query columns. Alias
columns in SQL to these exact names:

| Column                      | Effect                                                                                |
| --------------------------- | ------------------------------------------------------------------------------------- |
| `Map Plotting__icon`        | Numeric icon index (see `CarinaLayerConfig.ts`); also enables layer control           |
| `Map Plotting__depth`       | Hop depth, used with the network range circles                                        |
| `Map Plotting__range`       | Range circle radius in meters                                                         |
| `Map Plotting__selected`    | Truthy rows get a highlight ring, stay out of clusters, and the map zooms to fit them |
| `Map Plotting__entity_type` | Entity type sent to the polling API                                                   |
| `Map Plotting__entity_id`   | Entity ID sent to the polling API (falls back to the primary key column)              |
| `the_geom`                  | WKT / hex WKB / GeoJSON geometry rendered as lines and polygons                       |

## Step 1: Create the map card

Write a native question that returns every entity you want plotted, plus the
selection flag. Adapt the joins to the real schema; the key idea is that the
`Map Plotting__selected` expression decides what lights up, so "selecting
transformer 54 highlights every service location under transformer 54" is one
`CASE` branch:

```sql
SELECT
  a.id,
  a.name,
  a.latitude,
  a.longitude,
  a.icon_type   AS "Map Plotting__icon",
  a.entity_type AS "Map Plotting__entity_type",
  a.id          AS "Map Plotting__entity_id",
  CASE
    WHEN a.id = {{selected_id}} THEN 1
    WHEN a.parent_transformer_id = {{selected_id}} THEN 1
    ELSE 0
  END AS "Map Plotting__selected"
FROM assets a
WHERE a.entity_type = {{entity_type}}
   OR a.parent_transformer_id = {{selected_id}}
```

Give `selected_id` a default value like `-1` so the card renders before
anything is selected.

In the card's visualization settings, pick **Map** with map type **Pin map**,
and set the latitude and longitude columns. With the columns above present
you'll also see:

- **Zoom to selected rows** (on by default): refits the viewport whenever the
  set of selected rows changes.
- **Real-time poll API URL** and **Poll duration (minutes)**: see step 4.

## Step 2: Create the entity table card

A second native question drives the table (region 1 of the sketch):

```sql
SELECT a.id, a.name, a.location, a.notes
FROM assets a
WHERE a.entity_type = {{entity_type}}
```

## Step 3: Wire up the dashboard

1. Put the table card and the map card side by side, table on the left.
2. Add a dropdown filter named **Entity type** and connect it to the
   `entity_type` variable on both cards.
3. Add a number filter named **Selected entity** and connect it to the map
   card's `selected_id` variable.
4. On the table card, open **Click behavior**, choose **Update a dashboard
   filter**, and point **Selected entity** at the `id` column.

Clicking a row now sets the filter, the map card reruns with that entity (and
its service locations) flagged as selected, and the map draws highlight rings
and zooms to them. Selected markers never disappear into cluster bubbles, so
they stay visible at any zoom level.

## Step 4: Turn on real-time polling

Set **Real-time poll API URL** on the map card to the endpoint that flips
devices into real-time polling mode, and set **Poll duration (minutes)** to
how long the API should keep polling ("k minutes" in the design notes).

Once the URL is set, clicking a marker opens a popup with a poll button
instead of the usual drill-through menu. The button sends:

```json
POST <poll URL>
Content-Type: application/json

{
  "entity_type": "transformer",
  "entity_id": 54,
  "minutes": 5
}
```

The browser makes this request directly, so the polling API must either share
an origin with Metabase (put it behind the same reverse proxy) or allow
cross-origin `POST` requests from the Metabase origin.
