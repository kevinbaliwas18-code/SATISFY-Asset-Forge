from enum import Enum
from typing import Optional

from pydantic import BaseModel, Field


class GenerationType(str, Enum):
    TEXT_TO_3D = "text_to_3d"
    IMAGE_TO_3D = "image_to_3d"


class GenerationStatus(str, Enum):
    QUEUED = "queued"
    PROCESSING = "processing"
    COMPLETED = "completed"
    FAILED = "failed"


class GenerationRequest(BaseModel):
    generation_type: GenerationType

    prompt: Optional[str] = Field(
        default=None,
        max_length=2000
    )

    image_url: Optional[str] = None

    output_format: str = "glb"


class GenerationResponse(BaseModel):
    job_id: str
    status: GenerationStatus
    generation_type: GenerationType
    message: str
