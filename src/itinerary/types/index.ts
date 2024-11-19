import { PaginationTypes } from 'src/types';

export interface QueryItineraryTypes extends PaginationTypes {
  userId?: string;
  createdBy?: string;
  q?: string;
  isLandingPage?: string;
  popular?: string;
}
