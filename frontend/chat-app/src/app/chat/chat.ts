import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-chat',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './chat.component.html'
})
export class ChatComponent implements OnInit, OnDestroy {
  // Propiedades
  mensajes: Array<{usuario: string, texto: string}> = [];
  nombre: string = '';
  texto: string = '';
  private ws: WebSocket | null = null;
  
  ngOnInit() {
    // Conectar al backend cuando se carga el componente
    this.conectarWebSocket();
  }
  
  conectarWebSocket() {
    // IMPORTANTE: Cambia localhost por la IP de tu backend si es necesario
    this.ws = new WebSocket('ws://localhost:8000/ws');
    
    // Cuando se recibe un mensaje del servidor
    this.ws.onmessage = (evento) => {
      const mensaje = JSON.parse(evento.data);
      this.mensajes.push(mensaje);
      // Auto-scroll al final
      setTimeout(() => {
        const area = document.querySelector('.mensajes-area');
        if (area) area.scrollTop = area.scrollHeight;
      }, 100);
    };
    
    // Cuando se abre la conexión
    this.ws.onopen = () => {
      console.log('✅ Conectado al servidor WebSocket');
    };
    
    // Cuando hay error
    this.ws.onerror = (error) => {
      console.error('❌ Error WebSocket:', error);
    };
    
    // Cuando se cierra la conexión
    this.ws.onclose = () => {
      console.log('🔌 Desconectado del servidor');
    };
  }
  
  enviar() {
    // Validar que no esté vacío
    if (!this.nombre.trim() || !this.texto.trim()) {
      console.warn('Nombre o mensaje vacío');
      return;
    }
    
    // Crear mensaje
    const mensaje = {
      usuario: this.nombre,
      texto: this.texto
    };
    
    // Enviar por WebSocket
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(mensaje));
      this.texto = ''; // Limpiar input
    } else {
      console.error('WebSocket no está conectado');
    }
  }
  
  ngOnDestroy() {
    // Cerrar conexión al salir del componente
    if (this.ws) {
      this.ws.close();
    }
  }
}