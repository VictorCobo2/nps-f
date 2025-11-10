import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';

interface ApiResponse<T> { success:boolean; message?:string; data:T; }

export interface Survey {
  id: number;
  description: string;
  isActive: boolean;
  createAt: Date;
}

@Injectable({
  providedIn: 'root'
})
export class SurveyService {

  private api = environment.apiUrl;

  constructor(private http: HttpClient) {}

  getSurvey() {
    return this.http.get<ApiResponse<Survey>>(`${this.api}/Survey`);
  }
}
