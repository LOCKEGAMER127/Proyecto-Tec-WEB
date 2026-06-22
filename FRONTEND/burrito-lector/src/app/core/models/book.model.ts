export interface Book {
  id: number;
  title: string;
  authors: string;
  editorial: string;
  genre: string;
  synopsis: string;
  imageUrl?: string | null;
  createdAt: string;
  updatedAt: string;
}

/** Payload shape for create/update (sent as FormData, this just types the fields). */
export interface BookFormValue {
  title: string;
  authors: string;
  editorial: string;
  genre: string;
  synopsis: string;
}

/** Book enriched with rating info for the reader gallery. */
export interface BookWithRating extends Book {
  averageRating: number | null;
  ratingCount: number;
  myRating: number | null;
}
