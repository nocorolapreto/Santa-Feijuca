import { Component, OnInit } from '@angular/core';

interface OrderValueMap {
  [key: string]: number;
}

@Component({
  selector: 'app-shopper',
  templateUrl: './shopper.component.html',
  styleUrls: ['./shopper.component.css']
})
export class ShopperComponent implements OnInit {

  // --- ESTADOS DO COMPONENTE ---
  acceptedOrders = new Set<string>();
  orderValues: OrderValueMap = { jorginho: 18.5, mariana: 14, rafael: 16 };
  baseEarnings = 42.5;
  isAvailable = true;
  activeMotoboyOrder: string | null = null;
  activeScreen: string = 'home';
  activeDetailOrder: string | null = null;
  searchQuery = '';

  // Estados de Notificação
  notificationMessage = '';
  notificationClass = '';
  showNotification = false;
  isNotificationRefreshing = false;
  private notificationTimeout: any;

  // Estados dos Pedidos e Checkboxes
  orderCompletionStatus: { [key: string]: boolean } = {
    ana: false,
    jorginho: false,
    mariana: false,
    rafael: false
  };

  motoboyRequested: { [key: string]: boolean } = {
    ana: false,
    jorginho: false,
    mariana: false,
    rafael: false
  };

  checksState: { [key: string]: { [checkId: string]: boolean } } = {
    ana: {},
    jorginho: {},
    mariana: {},
    rafael: {}
  };

  ngOnInit(): void {
    // Inicializações se necessário
  }

  // --- NAVEGAÇÃO DE TELAS ---
  showScreen(name: string): void {
    this.activeScreen = name;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  get activeNav(): string {
    return this.activeScreen === 'detail' ? 'queue' : this.activeScreen;
  }

  showDetail(orderId: string): void {
    if (orderId === 'ana' && this.motoboyRequested['ana']) {
      return;
    }
    this.activeDetailOrder = orderId;
    this.showScreen('detail');
  }

  // --- CÁLCULOS E RESUMOS ---
  get orderCount(): number {
    return this.acceptedOrders.size + 1;
  }

  get totalEarnings(): string {
    const extras = Array.from(this.acceptedOrders).reduce(
      (sum, id) => sum + (this.orderValues[id] || 0), 0
    );
    return 'R$ ' + (this.baseEarnings + extras).toFixed(2).replace('.', ',');
  }

  // --- GESTÃO DE DISPONIBILIDADE ---
  toggleAvailability(): void {
    if (this.isAvailable && this.acceptedOrders.size > 0) {
      this.triggerQueueNotification('Você não pode ficar offline com pedidos na sua fila.');
      return;
    }
    this.isAvailable = !this.isAvailable;
  }

  // --- AÇÕES DE PEDIDO ---
  acceptOrder(orderId: string): void {
    if (!this.isAvailable || this.acceptedOrders.has(orderId)) return;

    if (this.acceptedOrders.size >= 2) {
      this.triggerQueueNotification('Sua fila já está cheia: você tem 3 pedidos.');
      return;
    }

    this.acceptedOrders.add(orderId);
    this.showDetail(orderId);
  }

  isOrderAdded(orderId: string): boolean {
    return this.acceptedOrders.has(orderId);
  }

  // --- CHECKBOXES E FINALIZAÇÃO ---
  onCheckChange(orderId: string, checkId: string, event: Event): void {
    const isChecked = (event.target as HTMLInputElement).checked;
    
    if (!this.checksState[orderId]) {
      this.checksState[orderId] = {};
    }
    this.checksState[orderId][checkId] = isChecked;

    // Exemplo: se todos os 3 checks da tela forem marcados
    const currentChecks = Object.values(this.checksState[orderId]);
    this.orderCompletionStatus[orderId] = currentChecks.length >= 3 && currentChecks.every(v => v);
  }

  callMotoboy(orderId: string): void {
    this.orderCompletionStatus[orderId] = false;
    this.activeMotoboyOrder = orderId;
    this.motoboyRequested[orderId] = true;
    this.triggerQueueNotification('Motoboy solicitado para este pedido.');
  }

  closeAnaOrder(): void {
    if (this.activeMotoboyOrder) {
      this.motoboyRequested[this.activeMotoboyOrder] = true;
    }
    this.showNotification = false;
  }

  // --- ÁUDIO E NOTIFICAÇÃO ---
  playNotificationSound(): void {
    const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContext) return;

    const audioContext = new AudioContext();
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    oscillator.type = 'triangle';
    oscillator.frequency.setValueAtTime(520, audioContext.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(760, audioContext.currentTime + 0.12);

    gain.gain.setValueAtTime(0.0001, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.08, audioContext.currentTime + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, audioContext.currentTime + 0.22);

    oscillator.connect(gain).connect(audioContext.destination);
    oscillator.start();
    oscillator.stop(audioContext.currentTime + 0.24);
  }

  triggerQueueNotification(message: string): void {
    this.notificationMessage = message;
    
    if (message.includes('Motoboy')) {
      this.notificationClass = 'alert-motoboy';
    } else if (message.includes('fila')) {
      this.notificationClass = 'alert-busy';
    } else {
      this.notificationClass = 'alert-full';
    }

    this.showNotification = true;
    this.isNotificationRefreshing = true;

    setTimeout(() => {
      this.isNotificationRefreshing = false;
    }, 10);

    this.playNotificationSound();

    clearTimeout(this.notificationTimeout);
    if (!message.includes('Motoboy')) {
      this.notificationTimeout = setTimeout(() => {
        this.showNotification = false;
      }, 4500);
    }
  }

  // --- BUSCA ---
  onSearchInput(event: Event): void {
    this.searchQuery = (event.target as HTMLInputElement).value.trim().toLowerCase();
  }

  isOrderVisible(searchData: string): boolean {
    if (!this.searchQuery) return true;
    return searchData.toLowerCase().includes(this.searchQuery);
  }
}