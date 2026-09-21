import L from "leaflet";

const DEFAULT_PIN_ICON_URL = "app/assets/img/pin.png";

// Selected rows keep their per-type glyph but get a highlight ring, drawn by
// the .carina-selected-marker CSS, so no separate "selected" image assets are
// needed.
export function selectedMarkerIcon(iconIndex?: number): L.DivIcon {
  const iconUrl =
    (iconIndex != null ? markerIcons[iconIndex]?.options.iconUrl : undefined) ??
    DEFAULT_PIN_ICON_URL;
  return L.divIcon({
    className: "carina-selected-marker",
    html: `<img src="${iconUrl}" alt="" />`,
    iconSize: [28, 32],
    iconAnchor: [15, 24],
    popupAnchor: [0, -13],
  });
}

export const markerIcons: Record<number, L.Icon> = {
  0: L.icon({
    //"lora"
    iconUrl: "app/assets/img/carina/lora.png",
    iconSize: [28, 32],
    iconAnchor: [15, 24],
    popupAnchor: [0, -13],
  }),
  1: L.icon({
    //"ODL"
    iconUrl: "app/assets/img/carina/null.png",
    iconSize: [28, 32],
    iconAnchor: [15, 24],
    popupAnchor: [0, -13],
  }),
  2: L.icon({
    //"UMD"
    iconUrl: "app/assets/img/carina/cpg.png",
    iconSize: [28, 32],
    iconAnchor: [15, 24],
    popupAnchor: [0, -13],
  }),
  3: L.icon({
    //"Prepay"
    iconUrl: "app/assets/img/carina/null.png",
    iconSize: [28, 32],
    iconAnchor: [15, 24],
    popupAnchor: [0, -13],
  }),
  4: L.icon({
    //"WH"
    iconUrl: "app/assets/img/carina/wise.png",
    iconSize: [28, 32],
    iconAnchor: [15, 24],
    popupAnchor: [0, -13],
  }),
  5: L.icon({
    //"CIU"
    iconUrl: "app/assets/img/carina/null.png",
    iconSize: [28, 32],
    iconAnchor: [15, 24],
    popupAnchor: [0, -13],
  }),
  6: L.icon({
    //"CAP"
    iconUrl: "app/assets/img/carina/capacitor.png",
    iconSize: [28, 32],
    iconAnchor: [15, 24],
    popupAnchor: [0, -13],
  }),
  7: L.icon({
    //"CPG"
    iconUrl: "app/assets/img/carina/cpg.png",
    iconSize: [28, 32],
    iconAnchor: [15, 24],
    popupAnchor: [0, -13],
  }),
  8: L.icon({
    //"Vaughn"
    iconUrl: "app/assets/img/carina/vaughn.png",
    iconSize: [28, 32],
    iconAnchor: [15, 24],
    popupAnchor: [0, -13],
  }),
  9: L.icon({
    //"WISE3"
    iconUrl: "app/assets/img/carina/wise.png",
    iconSize: [28, 32],
    iconAnchor: [15, 24],
    popupAnchor: [0, -13],
  }),
  10: L.icon({
    iconUrl: "app/assets/img/carina/transformer.png",
    iconSize: [28, 32],
    iconAnchor: [15, 24],
    popupAnchor: [0, -13],
  }),
  11: L.icon({
    iconUrl: "app/assets/img/carina/switch.png",
    iconSize: [28, 32],
    iconAnchor: [15, 24],
    popupAnchor: [0, -13],
  }),
  12: L.icon({
    iconUrl: "app/assets/img/carina/recloser.png",
    iconSize: [28, 32],
    iconAnchor: [15, 24],
    popupAnchor: [0, -13],
  }),
  13: L.icon({
    iconUrl: "app/assets/img/carina/sectionalizer.png",
    iconSize: [28, 32],
    iconAnchor: [15, 24],
    popupAnchor: [0, -13],
  }),
  14: L.icon({
    iconUrl: "app/assets/img/carina/single-phase-recloser.png",
    iconSize: [28, 32],
    iconAnchor: [15, 24],
    popupAnchor: [0, -13],
  }),
  15: L.icon({
    // "three-phasere-closer" is the asset's historical (typo'd) filename
    iconUrl: "app/assets/img/carina/three-phasere-closer.png",
    iconSize: [28, 32],
    iconAnchor: [15, 24],
    popupAnchor: [0, -13],
  }),
  16: L.icon({
    iconUrl: "app/assets/img/carina/three-single-phase-recloser.png",
    iconSize: [28, 32],
    iconAnchor: [15, 24],
    popupAnchor: [0, -13],
  }),
  17: L.icon({
    iconUrl: "app/assets/img/carina/two-single-phase-recloser.png",
    iconSize: [28, 32],
    iconAnchor: [15, 24],
    popupAnchor: [0, -13],
  }),
  18: L.icon({
    iconUrl: "app/assets/img/carina/street-light.png",
    iconSize: [28, 32],
    iconAnchor: [15, 24],
    popupAnchor: [0, -13],
  }),
  19: L.icon({
    iconUrl: "app/assets/img/carina/service-location.png",
    iconSize: [28, 32],
    iconAnchor: [15, 24],
    popupAnchor: [0, -13],
  }),
  20: L.icon({
    iconUrl: "app/assets/img/carina/down-guy.png",
    iconSize: [28, 32],
    iconAnchor: [15, 24],
    popupAnchor: [0, -13],
  }),
  21: L.icon({
    iconUrl: "app/assets/img/carina/primary-oh-line-section.png",
    iconSize: [28, 32],
    iconAnchor: [15, 24],
    popupAnchor: [0, -13],
  }),
  22: L.icon({
    iconUrl: "app/assets/img/carina/secondary-oh-line-section.png",
    iconSize: [28, 32],
    iconAnchor: [15, 24],
    popupAnchor: [0, -13],
  }),
  23: L.icon({
    iconUrl: "app/assets/img/carina/location.png",
    iconSize: [28, 32],
    iconAnchor: [15, 24],
    popupAnchor: [0, -13],
  }),
  24: L.icon({
    iconUrl: "app/assets/img/carina/unspecified-pole.png",
    iconSize: [28, 32],
    iconAnchor: [15, 24],
    popupAnchor: [0, -13],
  }),
};
