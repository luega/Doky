import uvicorn
from fastapi import FastAPI

app = FastAPI()


@app.get("/api/greeting")
def greeting() -> dict[str, str]:
    return {"message": "Buongiorno Luca"}


def main() -> None:
    uvicorn.run("doky.main:app", host="127.0.0.1", port=4321)
