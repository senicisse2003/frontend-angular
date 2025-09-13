import { Component, OnInit, ElementRef, ViewChild } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';

// Interface simple pour les messages
interface ChatMessage {
  id: number;
  message: string;
  reponse: string;
  timestamp: Date;
  isUser: boolean;
}

@Component({
  selector: 'app-chat-ia',
  templateUrl: './chat-ia.component.html',
  styleUrls: ['./chat-ia.component.css']
})
export class ChatIaComponent implements OnInit {
  @ViewChild('messagesContainer') messagesContainer!: ElementRef;
  
  isOpen = false;
  messages: ChatMessage[] = [];
  currentMessage = '';
  isLoading = false;

  constructor(private snackBar: MatSnackBar) {}

  ngOnInit(): void {
    this.addWelcomeMessage();
  }

  private addWelcomeMessage(): void {
    this.messages.push({
      id: 1,
      message: '',
      reponse: 'Bonjour ! Je suis votre assistant médical virtuel. Comment puis-je vous aider aujourd\'hui ?',
      timestamp: new Date(),
      isUser: false
    });
  }

  toggleChat(): void {
    this.isOpen = !this.isOpen;
    if (this.isOpen) {
      setTimeout(() => this.scrollToBottom(), 100);
    }
  }

  sendMessage(): void {
    if (!this.currentMessage.trim() || this.isLoading) return;

    // Ajouter le message de l'utilisateur
    const userMessage: ChatMessage = {
      id: this.messages.length + 1,
      message: this.currentMessage,
      reponse: '',
      timestamp: new Date(),
      isUser: true
    };
    this.messages.push(userMessage);

    const messageToSend = this.currentMessage;
    this.currentMessage = '';
    this.isLoading = true;
    
    this.scrollToBottom();

    // Simuler une réponse (remplacez par votre service réel)
    setTimeout(() => {
      const botMessage: ChatMessage = {
        id: this.messages.length + 1,
        message: '',
        reponse: this.generateResponse(messageToSend),
        timestamp: new Date(),
        isUser: false
      };
      this.messages.push(botMessage);
      this.isLoading = false;
      this.scrollToBottom();
    }, 2000);
  }

  private generateResponse(userMessage: string): string {
    // Réponses simples basées sur les mots-clés
    const message = userMessage.toLowerCase();
    
    if (message.includes('rdv') || message.includes('rendez-vous')) {
      return 'Pour prendre un rendez-vous, vous pouvez utiliser notre fonction de recherche de médecins. Souhaitez-vous que je vous guide ?';
    } else if (message.includes('médecin') || message.includes('docteur')) {
      return 'Je peux vous aider à trouver un médecin spécialisé. Quelle spécialité recherchez-vous ?';
    } else if (message.includes('paiement') || message.includes('prix')) {
      return 'Les paiements peuvent se faire en ligne ou au cabinet. Avez-vous une question spécifique sur les tarifs ?';
    } else if (message.includes('bonjour') || message.includes('salut')) {
      return 'Bonjour ! Comment puis-je vous aider avec vos besoins médicaux aujourd\'hui ?';
    } else {
      return 'Je comprends votre question. Pour une assistance plus détaillée, n\'hésitez pas à contacter notre équipe ou à utiliser les fonctionnalités de la plateforme.';
    }
  }

  clearChat(): void {
    if (confirm('Êtes-vous sûr de vouloir effacer la conversation ?')) {
      this.messages = [];
      this.addWelcomeMessage();
    }
  }

  private scrollToBottom(): void {
    setTimeout(() => {
      if (this.messagesContainer) {
        const element = this.messagesContainer.nativeElement;
        element.scrollTop = element.scrollHeight;
      }
    }, 100);
  }
}