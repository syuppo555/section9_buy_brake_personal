from fastapi import FastAPI

app = FastAPI(title="Buy Brake API")

@app.get("/")
def health_check():
    return {"status": "ok"}
