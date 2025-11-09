from pydantic import BaseModel

class Definition(BaseModel):
    term: str
    explanation: str
