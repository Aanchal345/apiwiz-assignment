// Constants for JSON Tree Visualizer

export const COLORS = {
  object: "#6A5ACD", // SlateBlue
  array: "#32CD32", // LimeGreen
  primitive: "#FFA500", // Orange
} as const;

export const HIGHLIGHT_STYLE = {
  border: "4px solid #FF00FF", // Bright magenta
  boxShadow: "0 0 20px #FF00FF",
} as const;

export const LAYOUT_CONSTANTS = {
  Y_SPACING: 120,
  X_SPACING: 200,
} as const;

export const NODE_STYLE = {
  color: "white",
  padding: 10,
  borderRadius: 8,
  border: "2px solid rgba(255,255,255,0.3)",
  fontSize: 14,
  minWidth: 100,
  textAlign: "center",
  fontWeight: 500,
} as const;

