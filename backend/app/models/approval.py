from pydantic import BaseModel, Field
from typing import Annotated, Optional

StatusType = Annotated[str, Field(pattern="^(pending|approved|rejected)$")]


class StatusUpdateRequest(BaseModel):
    status: StatusType

class EditQuestionRequest(BaseModel):
    question: Optional[str] = Field(None, description="New question text")
    answer: Optional[str] = Field(None, description="New answer text")
    category: Optional[str] = Field(None, description="New category")
    edited: Optional[bool] = Field(None, description="Was the question/answer edited?")