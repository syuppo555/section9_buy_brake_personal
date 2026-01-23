from fastapi import FastAPI

app = FastAPI(title="Buy Brake API")

@app.get("/health")
def health():
    return {"status": "ok"}
