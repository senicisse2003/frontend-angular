import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

import { ApiService } from './api.service';
import { ApiResponse } from '../../shared/models/api.model';

export interface ChatMessage {
  id: number;
  message: string;
  reponse: string;
  timestamp: Date;
  isUser: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class ChatIaService {
  
  constructor(private apiService: ApiService) {}

  envoyerMessage(message: string): Observable<ApiResponse<{reponse: string}>> {
    return this.apiService.post<{reponse: string}>('/chat-ia', { message });
  }
}