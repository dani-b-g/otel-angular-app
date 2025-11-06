import { Component } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css']
})
export class AppComponent {
  title = 'OTEL Angular App';

  constructor(private http: HttpClient) {}

  /**
   * Dispara una petición GET genérica para generar trazas.
   */
  makeRequest(): void {
    // Realiza una llamada al backend (ajusta la URL según tu API)
    this.http.get('/api/hello').subscribe({
      next: (response) => console.log('Respuesta:', response),
      error: (err) => console.error('Error:', err)
    });
  }
}