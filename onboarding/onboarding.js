import { Component, HostListener, OnInit } from '@angular/core';

@Component({
  selector: 'app-onboarding',
  templateUrl: './onboarding.component.html',
  styleUrls: ['./onboarding.component.css']
})
export class OnboardingComponent implements OnInit {

  labels: string[] = ["Cliente", "Motorista parceiro", "Mercado parceiro", "Shopper"];
  currentSlide: number = 0;

  ngOnInit(): void {
    // Inicialização do componente
  }

  get statusText(): string {
    return `Perfil exibido: ${this.labels[this.currentSlide]}`;
  }

  showSlide(index: number): void {
    const total = this.labels.length;
    this.currentSlide = (index + total) % total;
  }

  nextSlide(): void {
    this.showSlide(this.currentSlide + 1);
  }

  previousSlide(): void {
    this.showSlide(this.currentSlide - 1);
  }

  selectDot(index: number): void {
    this.showSlide(index);
  }

  // Captura os eventos de teclado (Setas Esquerda e Direita)
  @HostListener('window:keydown', ['$event'])
  handleKeyboardEvent(event: KeyboardEvent): void {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      this.previousSlide();
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      this.nextSlide();
    }
  }
}