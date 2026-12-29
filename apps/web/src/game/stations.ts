export const stations = [
    {id: "document-library-heading", name: "Document Library"},
    {id: "chunking-factory-heading", name: "Chunking Factory"},
] as const;

export type StationId = (typeof stations)[number]["id"];