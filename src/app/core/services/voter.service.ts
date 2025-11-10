import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from 'src/environments/environment';

interface ApiResponse<T> { success:boolean; message?:string; data:T; }
interface VoteReq { surveyId: number; score: number; }
interface MyVoteRes { surveyId: number; score: number; createdAt: string; }

@Injectable({ providedIn: 'root' })
export class VoterService {
  private api = environment.apiUrl;

  constructor(private http: HttpClient) {}

  vote(body: VoteReq) {
    return this.http.post<ApiResponse<unknown>>(`${this.api}/voter/vote`, body);
  }

  myVote() {
    return this.http.get<ApiResponse<MyVoteRes | null>>(`${this.api}/voter/myvote`);
  }

}
