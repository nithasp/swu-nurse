// `{ id, name }` pairs that the frontend selects bind to. Database-backed lists carry a numeric
// id; synthetic lists such as publication years and module codes carry a string one.
export interface IdNameOption {
  id: number;
  name: string;
}

export interface CodeNameOption {
  id: string;
  name: string;
}
