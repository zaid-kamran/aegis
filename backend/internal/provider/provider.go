package provider

import "context"

type Message struct {
    Role    string `json:"role"`
    Content string `json:"content"`
}

type Request struct {
    System   string
    Messages []Message
}

type Response struct {
    Text  string
    Model string
}

type Provider interface {
    Name() string
    Complete(ctx context.Context, req Request) (Response, error)
}
