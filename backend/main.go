package main

import (
	"fmt"
	"log"
	"net/http"
	"os"
	"path/filepath"
	"strings"

	"github.com/gorilla/mux"
	"github.com/gorilla/websocket"
)

var upgrader = websocket.Upgrader{
	CheckOrigin: func(r *http.Request) bool { return true },
}
var hub = NewHub()

func wsHandler(w http.ResponseWriter, r *http.Request) {
	room := mux.Vars(r)["room"]
	conn, err := upgrader.Upgrade(w, r, nil)
	if err != nil {
		log.Println("Upgrade error:", err)
		return
	}
	client := &Client{conn: conn, room: room, send: make(chan []byte)}
	hub.AddClient(room, client)

	go func() {
		for msg := range client.send {
			err := conn.WriteMessage(websocket.TextMessage, msg)
			if err != nil {
				break
			}
		}
		conn.Close()
	}()

	for {
		_, msg, err := conn.ReadMessage()
		if err != nil {
			break
		}
		hub.Broadcast(room, msg, client)
	}

	hub.RemoveClient(room, client)
	conn.Close()
}

func serveStatic(buildDir string) http.HandlerFunc {
	fs := http.FileServer(http.Dir(buildDir))
	return func(w http.ResponseWriter, r *http.Request) {
		p := r.URL.Path
		if strings.HasPrefix(p, "/api/") || strings.HasPrefix(p, "/ws/") {
			http.NotFound(w, r)
			return
		}
		absPath := filepath.Join(buildDir, filepath.Clean(p))
		_, err := os.Stat(absPath)
		if os.IsNotExist(err) || p == "/" {
			http.ServeFile(w, r, filepath.Join(buildDir, "index.html"))
		} else {
			fs.ServeHTTP(w, r)
		}
	}
}

func main() {
	r := mux.NewRouter()
	r.HandleFunc("/ws/{room}", wsHandler)
	buildDir := "./frontend/dist"
	r.PathPrefix("/").HandlerFunc(serveStatic(buildDir))
	fmt.Println("Rodando em http://localhost:8080")
	log.Fatal(http.ListenAndServe(":8080", r))
}
