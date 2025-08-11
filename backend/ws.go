package main

import (
	"sync"

	"github.com/gorilla/websocket"
)

type Client struct {
	conn *websocket.Conn
	room string
	send chan []byte
}

type Hub struct {
	clients map[string]map[*Client]bool
	lock    sync.RWMutex
}

func NewHub() *Hub {
	return &Hub{
		clients: make(map[string]map[*Client]bool),
	}
}

func (h *Hub) AddClient(room string, client *Client) {
	h.lock.Lock()
	defer h.lock.Unlock()
	if h.clients[room] == nil {
		h.clients[room] = make(map[*Client]bool)
	}
	h.clients[room][client] = true
}

func (h *Hub) RemoveClient(room string, client *Client) {
	h.lock.Lock()
	defer h.lock.Unlock()
	if _, ok := h.clients[room][client]; ok {
		delete(h.clients[room], client)
		close(client.send)
	}
}

func (h *Hub) Broadcast(room string, message []byte, sender *Client) {
	h.lock.RLock()
	defer h.lock.RUnlock()
	for c := range h.clients[room] {
		if c != sender {
			select {
			case c.send <- message:
			default:
				close(c.send)
				delete(h.clients[room], c)
			}
		}
	}
}
