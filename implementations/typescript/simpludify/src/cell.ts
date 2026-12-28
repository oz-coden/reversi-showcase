export type Player = "black" | "white";
export type Cell = Player | null;
export const opposite = (p: Player): Player => p === "black" ? "white" : "black";
