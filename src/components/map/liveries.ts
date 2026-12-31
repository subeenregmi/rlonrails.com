export interface Livery {
  name: string;
  body: string;
  band: string;
  windows: string;
  edge: string;
}

export const LIVERIES: Livery[] = [
  { name: "LNER", body: "#CE0E2D", band: "#FFFFFF", windows: "#FFFFFF", edge: "#FFFFFF" },
  { name: "Avanti West Coast", body: "#F4F4F2", band: "#00A65E", windows: "#1F2A37", edge: "#8B9096" },
  { name: "GWR", body: "#0A4B3B", band: "#3C8D5A", windows: "#FFFFFF", edge: "#FFFFFF" },
  { name: "ScotRail", body: "#0B4EA2", band: "#FFFFFF", windows: "#FFFFFF", edge: "#FFFFFF" },
  { name: "CrossCountry", body: "#7C1D3F", band: "#C8CCD0", windows: "#FFFFFF", edge: "#FFFFFF" },
  { name: "Northern", body: "#2C2A6B", band: "#FFFFFF", windows: "#FFFFFF", edge: "#FFFFFF" },
  { name: "TransPennine Express", body: "#0C3C78", band: "#7D3F98", windows: "#FFFFFF", edge: "#FFFFFF" },
  { name: "Elizabeth line", body: "#6950A1", band: "#FFFFFF", windows: "#FFFFFF", edge: "#FFFFFF" },
  { name: "Thameslink", body: "#F4F4F2", band: "#E5007E", windows: "#1F2A37", edge: "#8B9096" },
  { name: "Southern", body: "#3FA535", band: "#FFFFFF", windows: "#FFFFFF", edge: "#FFFFFF" },
  { name: "East Midlands Railway", body: "#4A2C7C", band: "#FFFFFF", windows: "#FFFFFF", edge: "#FFFFFF" },
  { name: "Greater Anglia", body: "#D52B1E", band: "#D9D9D9", windows: "#FFFFFF", edge: "#FFFFFF" },
  { name: "Merseyrail", body: "#FFD100", band: "#3A3A3A", windows: "#1F2A37", edge: "#8B9096" },
  { name: "London Overground", body: "#EF7B10", band: "#FFFFFF", windows: "#FFFFFF", edge: "#FFFFFF" },
  { name: "c2c", body: "#5C2D91", band: "#FFFFFF", windows: "#FFFFFF", edge: "#FFFFFF" },
  { name: "Chiltern Railways", body: "#F4F4F2", band: "#0B3D91", windows: "#1F2A37", edge: "#8B9096" },
  { name: "London Underground", body: "#F4F4F2", band: "#E32017", windows: "#1F2A37", edge: "#8B9096" },
];
