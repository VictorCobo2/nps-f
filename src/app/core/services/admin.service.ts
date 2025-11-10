import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from 'src/environments/environment';

type ApiResponse<T> = { success:boolean; data:T; message?:string };

export interface NpsSummaryDto {
  surveyId: number;
  question: string;
  totalVotes: number;
  promoters: number;
  passives: number;
  detractors: number;
  nps: number;
}

@Injectable({ providedIn: 'root' })
export class AdminService {
  private api = environment.apiUrl;
  constructor(private http: HttpClient) {}

  getSummary() {
    return this.http.get<ApiResponse<NpsSummaryDto>>(`${this.api}/Admin/summary`);
  }
}
