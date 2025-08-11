export type Message =
  | { type: "text"; content: string }
  | { type: "draw"; data: DrawAction };

export type DrawAction = {
  tool: "pen" | "rect" | "line" | "circle" | "erase" | "clear";
  color?: string;
  stroke?: number;
  points?: Array<{x:number, y:number}>;
  start?: {x:number, y:number};
  end?: {x:number, y:number};
};
