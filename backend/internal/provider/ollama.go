package provider

import (
    "bytes"
    "context"
    "encoding/json"
    "fmt"
    "net/http"
)

type Ollama struct {
    BaseURL string
    Model   string
}

func (o Ollama) Name() string { return "ollama" }

func (o Ollama) Complete(ctx context.Context, req Request) (Response, error) {
    base := o.BaseURL
    if base == "" {
        base = "http://localhost:11434"
    }
    model := o.Model
    if model == "" {
        model = "qwen2.5:1.5b"
    }

    msgs := []map[string]string{}
    if req.System != "" {
        msgs = append(msgs, map[string]string{"role": "system", "content": req.System})
    }
    for _, m := range req.Messages {
        msgs = append(msgs, map[string]string{"role": m.Role, "content": m.Content})
    }

    payload := map[string]any{
        "model":    model,
        "messages": msgs,
        "stream":   false,
        "format":   "json",
    }
    body, _ := json.Marshal(payload)

    httpReq, err := http.NewRequestWithContext(ctx, http.MethodPost, base+"/api/chat", bytes.NewReader(body))
    if err != nil {
        return Response{}, err
    }
    httpReq.Header.Set("Content-Type", "application/json")

    res, err := http.DefaultClient.Do(httpReq)
    if err != nil {
        return Response{}, fmt.Errorf("ollama request: %w", err)
    }
    defer res.Body.Close()

    var parsed struct {
        Message struct {
            Content string `json:"content"`
        } `json:"message"`
    }
    if err := json.NewDecoder(res.Body).Decode(&parsed); err != nil {
        return Response{}, fmt.Errorf("ollama decode: %w", err)
    }
    return Response{Text: parsed.Message.Content, Model: model}, nil
}
