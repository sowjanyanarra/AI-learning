import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { PromptPreview } from '../models/types';
import { environment } from '../../environments/environment';

interface ClaudeResponse {
  content: Array<{ text: string }>;
}

@Injectable({ providedIn: 'root' })
export class ClaudeApiService {
  private readonly apiUrl = 'https://api.anthropic.com/v1/messages';

  constructor(private http: HttpClient) {}

  ask(prompt: PromptPreview): Observable<ClaudeResponse> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json',
      'x-api-key': environment.anthropicApiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    });

    const body = {
      model: 'claude-sonnet-4-6',
      max_tokens: 1000,
      system: prompt.system,
      messages: [{ role: 'user', content: prompt.user }],
    };

    return this.http.post<ClaudeResponse>(this.apiUrl, body, { headers });
  }
}
