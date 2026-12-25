package provider

import (
    "bytes"
    "context"
    "encoding/json"
    "fmt"
    "net/http"
    "os"
)

type Groq struct {
    Model string
}

func (Groq) Name() string { return "groq" }

func (g Groq) Complete(ctx context.Context, req Request) (Response, error) {
    key := os.Getenv("GROQ_API_KEY")
    if key == "" {
        return Response{}, fmt.Errorf("GROQ_API_KEY not set")
    }
    model := g.Model
    if model == "" {
        model = "llama-3.1-8b-instant"
    }
    msgs := []map[string]string{}
    if req.System != "" {
        msgs = append(msgs, map[string]string{"role": "system", "content": req.System})
    }
    for _, m := range req.Messages {
        msgs = append(msgs, map[string]string{"role": m.Role, "content": m.Content})
    }
    payload := map[string]any{
        "model": model,
        "messages": msgs,
    }
    body, _ := json.Marshal(payload)
    httpReq, err := http.NewRequestWithContext(ctx, http.MethodPost,
        "https://api.groq.com/openai/v1/chat/completions", bytes.NewReader(body))
    if err != nil {
        return Response{}, err
    }
    httpReq.Header.Set("Content-Type", "application/json")
    httpReq.Header.Set("Authorization", "Bearer "+key)

    res, err := http.DefaultClient.Do(httpReq)
    if err != nil {
        return Response{}, err
    }
    defer res.Body.Close()

    var parsed struct {
        Choices []struct {
            Message struct {
                Content string `json:"content"`
            } `json:"message"`
        } `json:"choices"`
    }
    if err := json.NewDecoder(res.Body).Decode(&parsed); err != nil {
        return Response{}, err
    }
    if len(parsed.Choices) == 0 {
        return Response{}, fmt.Errorf("groq: empty response")
    }
    return Response{Text: parsed.Choices[0].Message.Content, Model: model}, nil
}
