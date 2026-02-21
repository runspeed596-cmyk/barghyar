import { Client } from '@stomp/stompjs';
import SockJS from 'sockjs-client';

class WebSocketService {
    client: Client;
    isConnected: boolean = false;

    constructor() {
        this.client = new Client({
            // Use SockJS fallback
            webSocketFactory: () => new SockJS(`${process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api'}/ws`),
            onConnect: () => {
                console.log('Connected to WebSocket');
                this.isConnected = true;
            },
            onDisconnect: () => {
                console.log('Disconnected from WebSocket');
                this.isConnected = false;
            },
            onStompError: (frame) => {
                console.error('Broker reported error: ' + frame.headers['message']);
                console.error('Additional details: ' + frame.body);
            },
            reconnectDelay: 5000,
            heartbeatIncoming: 4000,
            heartbeatOutgoing: 4000,
        });
    }

    connect(token: string) {
        if (token) {
            this.client.connectHeaders = {
                Authorization: `Bearer ${token}`
            };
            this.client.activate();
        }
    }

    disconnect() {
        this.client.deactivate();
    }

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    subscribe(topic: string, callback: (message: any) => void) {
        if (!this.client.connected) {
            // Retry subscription after short delay if not connected yet
            setTimeout(() => this.subscribe(topic, callback), 1000);
            return;
        }
        return this.client.subscribe(topic, (message) => {
            try {
                const body = JSON.parse(message.body);
                callback(body);
            } catch (e) {
                console.error('Error parsing WebSocket message', e);
            }
        });
    }
}

export const webSocketService = new WebSocketService();
