export interface Rating {
  id: number;
  score: number;
  userId: number;
  bookId: number;
  createdAt: string;
  updatedAt: string;
}

export interface RatingAverage {
  average: number | null;
  count: number;
}
