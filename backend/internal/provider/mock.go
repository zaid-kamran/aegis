package provider

import (
    "context"
    "fmt"
)

// MockProvider echoes a canned response. Used until a real provider is plugged in.
type MockProvider struct{}

func (MockProvider) Name() string { return "mock" }

func (MockProvider) Complete(ctx context.Context, req Request) (Response, error) {
    return Response{
        Text:  fmt.Sprintf("MOCK: I received %d message(s).", len(req.Messages)),
        Model: "mock-1",
    }, nil
}
